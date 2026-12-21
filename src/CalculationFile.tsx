import { useRef, useState } from "react";
import { z } from "zod";
import { Download, Upload } from "lucide-react";
import {
  termSchema,
  balanceSchema,
  now,
  policySchema,
  type Term,
} from "./model";
import {
  validScale,
  validLinks,
  evaluate,
  semester,
  opening,
  weighted,
  history,
} from "./engine";
import { useApp, Note, result } from "./ui";
import { download } from "./platform";
const worksheet = z.strictObject({
  kind: z.enum(["quick", "manual"]),
  policy: policySchema,
  prior: balanceSchema,
  rows: z
    .array(
      z.strictObject({
        gpa: z.string().max(32),
        gpaCredits: z.string().max(32),
      }),
    )
    .min(1)
    .max(160),
  courses: z.boolean(),
  term: termSchema,
});
type Sheet = z.infer<typeof worksheet>;
const calculation = z.union([
  z.strictObject({ kind: z.literal("semester"), term: termSchema }),
  worksheet,
]);
type Calculation = z.infer<typeof calculation>;
const format = "GradeBondhu/calculation/1";
const envelope = z.strictObject({
  format: z.literal(format),
  exported: z.iso.datetime(),
  calculation,
  sha256: z.string().length(64),
});
async function checksum(value: unknown) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(value)),
  );
  return Array.from(new Uint8Array(bytes), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
function check(data: Calculation) {
  const { term: x } = data;
  if (
    !validScale(x.policy) ||
    new Set(x.rows.map((c) => c.id)).size !== x.rows.length ||
    x.rows.some((c) => evaluate(c, x.policy).state === "invalid")
  )
    throw Error("Invalid course");
  if (
    data.kind !== "semester" &&
    (!validScale(data.policy) ||
      !opening(data.prior, data.policy) ||
      JSON.stringify(data.policy) !== JSON.stringify(x.policy) ||
      !validLinks([x]) ||
      (!data.courses && !weighted(data.rows, data.policy)))
  )
    throw Error("Invalid totals");
}
export async function serializeCalculation(input: Calculation) {
  const value = calculation.parse(input);
  check(value);
  const base = { format, exported: now(), calculation: value };
  return JSON.stringify({ ...base, sha256: await checksum(base) }, null, 2);
}
export async function parseCalculation(text: string) {
  if (text.length > 1048576) throw Error("Size");
  const { sha256, ...base } = envelope.parse(JSON.parse(text));
  if ((await checksum(base)) !== sha256) throw Error("Damaged");
  check(base.calculation);
  return base;
}
type Props =
  { x: Term; saved?: boolean } | { sheet: Sheet; load: (data: Sheet) => void };
export function CalculationFile(props: Props) {
  const { s, t, atomic } = useApp(),
    file = useRef<HTMLInputElement>(null),
    [error, setError] = useState(""),
    [info, show] = useState(""),
    [reading, busy] = useState(false);
  const data: Calculation =
    "sheet" in props ? props.sheet : { kind: "semester", term: props.x };
  const save = async () => {
    setError("");
    show("");
    if (
      !confirm(
        t(
          "Download this calculation as readable JSON? It contains unmasked course names and results.",
          "এই হিসাব পাঠযোগ্য JSON হিসেবে নেবেন? এতে কোর্সের নাম ও ফল দেখা যাবে।",
        ),
      )
    )
      return;
    try {
      await download(
        "Grade Bondhu-" +
          data.kind +
          "-" +
          new Date().toISOString().slice(0, 10) +
          ".json",
        "application/json",
        await serializeCalculation(data),
      );
    } catch {
      setError(
        t(
          "Check fields and file access. Download cancelled or invalid values.",
          "ঘর ও ফাইলের অনুমতি দেখুন। ডাউনলোড বাতিল বা ভুল মান।",
        ),
      );
    }
  };
  async function restore(f: File) {
    busy(true);
    show("");
    setError("");
    try {
      if (f.size > 1048576) throw Error("Size");
      const v = await parseCalculation(await f.text()),
        c = v.calculation,
        x = c.term;
      if ((c.kind === "semester") !== (data.kind === "semester")) {
        setError(
          t(
            "Open this file in its original calculator. For a full backup use Backup & restore.",
            "ফাইলটি মূল ক্যালকুলেটরে খুলুন। পূর্ণ ব্যাকআপের জন্য ব্যাকআপ ও পুনরুদ্ধার ব্যবহার করুন।",
          ),
        );
        return;
      }
      const details =
        new Date(v.exported).toLocaleString() + " · " + x.policy.name;
      if (c.kind === "semester") {
        if (s.terms.some((term) => term.id === x.id)) {
          setError(
            t(
              "This semester is already saved. Edit it in My semesters.",
              "এই সেমিস্টার ইতিমধ্যে আছে। আমার সেমিস্টার থেকে সম্পাদনা করুন।",
            ),
          );
          return;
        }
        if (
          !validLinks([...s.terms, x]) ||
          !history([...s.terms, x], s.policy, s.balance)
        ) {
          setError(
            t(
              "Check the point scale and earlier retake records. Restore related terms from a full backup first.",
              "পয়েন্ট স্কেল ও পুনরায় নেওয়ার আগের রেকর্ড দেখুন। পূর্ণ ব্যাকআপ থেকে সম্পর্কিত সেমিস্টার আগে ফেরান।",
            ),
          );
          return;
        }
        if (
          !confirm(
            details +
              "\n" +
              x.name +
              " · " +
              x.rows.length +
              " " +
              t("courses", "কোর্স") +
              " · GPA " +
              result(semester(x), x.policy, t) +
              "\n" +
              t(
                "Replace only the current draft? Save semester separately to record it.",
                "শুধু বর্তমান খসড়া বদলাবেন? রেকর্ডের জন্য সেমিস্টার আলাদা করে সংরক্ষণ করুন।",
              ),
          )
        )
          return;
        if (!(await atomic({ ...s, draft: x }))) throw Error("Storage");
        show(
          t(
            "Draft restored. Review it before saving.",
            "খসড়া ফেরানো হয়েছে। দেখে সংরক্ষণ করুন।",
          ),
        );
      } else if ("sheet" in props) {
        if (JSON.stringify(c.policy) !== JSON.stringify(s.policy)) {
          setError(
            t(
              "Select the matching grading policy first.",
              "আগে একই গ্রেডিং নীতি বাছুন।",
            ),
          );
          return;
        }
        if (
          confirm(
            details +
              "\n" +
              t(
                "Replace the current estimate only?",
                "শুধু বর্তমান অনুমান বদলাবেন?",
              ),
          )
        ) {
          props.load(c);
          show(t("Calculation loaded", "হিসাব লোড হয়েছে"));
        }
      }
    } catch {
      setError(
        t(
          "Cannot load this calculation. Check the file, size (1 MiB) and storage. For backups use Backup & restore.",
          "হিসাব খোলা যায়নি। ফাইল, আকার (১ MiB) ও স্টোরেজ দেখুন। ব্যাকআপের জন্য ব্যাকআপ ও পুনরুদ্ধার ব্যবহার করুন।",
        ),
      );
    } finally {
      busy(false);
    }
  }
  return (
    <div className="filebar">
      <div className="flex">
        <button className="outline" onClick={save}>
          <Download />
          {t("Download JSON", "JSON ডাউনলোড")}
        </button>
        {!("saved" in props && props.saved) && (
          <>
            <button
              className="outline"
              disabled={reading}
              onClick={() => file.current?.click()}
            >
              <Upload />
              {t("Upload JSON", "JSON আপলোড")}
            </button>
            <input
              ref={file}
              type="file"
              hidden
              accept=".json,application/json"
              aria-label={t("Calculation file", "হিসাবের ফাইল")}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (f) void restore(f);
              }}
            />
          </>
        )}
      </div>
      {error && <Note error>{error}</Note>}
      {info && <Note>{info}</Note>}
    </div>
  );
}
