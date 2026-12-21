import { useState } from "react";
import { Trash2 } from "lucide-react";
import { ugc, uid, now, statuses, type Policy } from "./model";
import {
  useApp,
  Panel,
  Note,
  Field,
  Check,
  Select,
  result,
  ruleName,
} from "./ui";
import { RulePicker, usable } from "./Courses";
import { history, marks, norm, validScale, opening } from "./engine";
import { Device } from "./platform";
import { native } from "./storage";
const pg: Policy = {
  ...ugc,
  id: "buet-pg",
  name: "BUET CSE · PG",
  countF: false,
  bands: ["A+", "A", "B+", "B", "C", "F"].map((label, i) => ({
    label,
    min: String([90, 80, 70, 60, 50, 0][i]),
    points: String([4, 3.5, 3, 2.5, 2, 0][i]),
    pass: i < 5,
  })),
};
const profiles: [string, string, string, string, Policy | null][] = [
  [
    "UGC",
    "Bangladesh University Grants Commission",
    "2006–07 · Uniform recommendation",
    "https://ugc.portal.gov.bd/pages/static-pages/6922dfaf933eb65569e23765",
    ugc,
  ],
  [
    "DIU",
    "Daffodil International University",
    "Student Handbook 2024",
    "https://webbackend.daffodilvarsity.edu.bd/brochure/student-handbook2024/PDF.pdf",
    { ...ugc, id: "diu24", name: "DIU · 2024" },
  ],
  [
    "DU",
    "University of Dhaka",
    "Bangla BA Honours",
    "https://bangla.du.ac.bd/programme-b-a-honours/",
    { ...ugc, id: "du", name: "DU Bangla · BA" },
  ],
  [
    "BUET",
    "Bangladesh University of Engineering and Technology",
    "CSE undergraduate · UG",
    "https://cse.buet.ac.bd/home/ug",
    { ...ugc, id: "buet-ug", name: "BUET CSE · UG", countF: false },
  ],
  [
    "BUET",
    "Bangladesh University of Engineering and Technology",
    "CSE postgraduate · PG",
    "https://cse.buet.ac.bd/academics/pg_eval",
    pg,
  ],
  [
    "UU",
    "Uttara University",
    "Controller of Examinations",
    "https://uttarauniversity.edu.bd/office-of-the-controller-of-examinations/",
    { ...ugc, id: "uu", name: "Uttara · UGC" },
  ],
  [
    "GUB",
    "Green University of Bangladesh",
    "Regulations",
    "https://green.edu.bd/MAIN-SITE-GUB/public/rules-regulation",
    null,
  ],
  [
    "WUB",
    "World University of Bangladesh",
    "Education · Undergraduate",
    "https://www.wub.edu.bd/academics/academic_progress_grading_policy",
    null,
  ],
  [
    "BRACU",
    "BRAC University",
    "Policies",
    "https://www.bracu.ac.bd/academics/policies-and-procedures",
    null,
  ],
];
export function Scales() {
  const { s, t, atomic } = useApp(),
    [search, find] = useState(""),
    [p, set] = useState<Policy>({
      ...s.policy,
      id: uid(),
      name: "",
      version: 1,
    }),
    [sample, show] = useState("79.99"),
    [message, say] = useState("");
  const ok = validScale(p);
  const apply = async (policy: Policy, save = false, recalc = false) => {
    const terms = recalc
      ? s.terms.map((x) => ({ ...x, policy, updated: now() }))
      : s.terms;
    const before = history(s.terms, s.policy, s.balance),
      after = history(terms, policy, s.balance);
    if (
      !after ||
      !terms.every(usable) ||
      !opening(s.balance, policy) ||
      (save && s.custom.length >= 50)
    ) {
      alert(
        t(
          "Cannot combine these scales, invalid grades or 50-scale limit reached.",
          "স্কেল মিলছে না, গ্রেড ভুল বা ৫০টি স্কেলের সীমা হয়েছে।",
        ),
      );
      return;
    }
    const text = recalc
      ? t(
          "Recalculate all saved terms? Their policy snapshots will be replaced. Back up first.",
          "সব ফল আবার হিসাব করবেন? সংরক্ষিত স্কেল বদলাবে। আগে ব্যাকআপ নিন।",
        )
      : t(
          "Use for draft and future grades? Existing term snapshots stay fixed. Cumulative repeat rules can change.",
          "খসড়া ও ভবিষ্যৎ ফলে ব্যবহার করবেন? পুরোনো সেমিস্টার অপরিবর্তিত থাকবে। সামগ্রিক পুনরাবৃত্তির নিয়ম বদলাতে পারে।",
        );
    if (
      !confirm(
        text +
          "\n" +
          policy.name +
          " · " +
          ruleName(policy.rule, t) +
          "\nCGPA " +
          result(before, s.policy, t) +
          " → " +
          result(after, policy, t),
      )
    )
      return;
    try {
      if (
        !(await atomic({
          ...s,
          custom: save ? [...s.custom, policy] : s.custom,
          policy,
          terms,
          draft: { ...s.draft, policy, updated: now() },
        }))
      )
        throw Error();
      say(t("Scale applied", "স্কেল প্রয়োগ হয়েছে"));
      set({ ...policy, name: "", id: uid(), version: policy.version + 1 });
    } catch {
      say(
        t(
          "Could not save. Previous scale retained.",
          "সংরক্ষণ হয়নি। আগের স্কেল আছে।",
        ),
      );
    }
  };
  const edit = (d: Partial<Policy>) => set({ ...p, ...d });
  return (
    <div className="stack">
      <Panel title={s.policy.name}>
        <Note>
          {t(
            "Reviewed 21 Dec 2026. Confirm your session, repeats and status rules. Unspecified rules are estimates. No affiliation.",
            "২১ ডিসেম্বর ২০২৬ পর্যালোচিত। সেশন, পুনরাবৃত্তি ও অবস্থা যাচাই করুন। অনির্দিষ্ট নিয়ম অনুমানভিত্তিক। কোনো আনুষ্ঠানিক সম্পর্ক নেই।",
          )}
        </Note>
        <p role="status">{message}</p>
        <Field
          label={t(
            "Search institution, programme or session",
            "প্রতিষ্ঠান, প্রোগ্রাম বা সেশন খুঁজুন",
          )}
          value={search}
          set={find}
        />
        {[
          ...profiles,
          ...s.custom.map(
            (v) =>
              [
                "Custom",
                v.name,
                "v" + v.version,
                "",
                v,
              ] as (typeof profiles)[number],
          ),
        ]
          .filter((r) =>
            r
              .slice(0, 3)
              .join(" ")
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
          )
          .map(([abbr, name, scope, url, v]) => (
            <details key={url || v?.id}>
              <summary>
                {abbr} · {scope} —{" "}
                {!v
                  ? t("Needs review", "যাচাই বাকি")
                  : !url
                    ? t("Custom", "নিজস্ব")
                    : v === ugc
                      ? t("UGC default", "ইউজিসি ডিফল্ট")
                      : v === pg
                        ? t(
                            "Verified programme rules (scale, F, audit)",
                            "প্রোগ্রামের স্কেল, F ও অডিট যাচাইকৃত",
                          )
                        : t("Verified scale only", "শুধু স্কেল যাচাইকৃত")}
              </summary>
              <b>{name}</b>
              {v ? (
                <>
                  <p>
                    {v.bands
                      .map(
                        (b) => b.min + "% " + b.label + " (" + b.points + ")",
                      )
                      .join(" · ")}
                  </p>
                  <p>
                    {v.countF
                      ? t("F counts", "F গণ্য")
                      : t("F excluded", "F বাদ")}{" "}
                    · {ruleName(v.rule, t)}
                  </p>
                  {v.id === "buet-ug" && (
                    <Note>
                      {t(
                        "F exclusion follows the 2016 CSE calendar. Check your cohort.",
                        "F বাদ ২০১৬ সিএসই ক্যালেন্ডার অনুযায়ী। আপনার ব্যাচ যাচাই করুন।",
                      )}
                    </Note>
                  )}
                  <div className="flex">
                    <button className="outline" onClick={() => apply(v)}>
                      {t("Use scale", "স্কেল ব্যবহার")}
                    </button>
                    <button
                      onClick={() => {
                        set({
                          ...v,
                          id: uid(),
                          name: v.name + " · " + (v.version + 1),
                          version: v.version + 1,
                        });
                        document.getElementById("custom")?.scrollIntoView();
                      }}
                    >
                      {t("Customize copy", "কপি সম্পাদনা")}
                    </button>
                  </div>
                </>
              ) : (
                <Note>
                  {t(
                    "Insufficient evidence. Choose UGC explicitly or build your own below.",
                    "প্রমাণ অপর্যাপ্ত। নিজে ইউজিসি বাছুন বা নিচে স্কেল তৈরি করুন।",
                  )}
                </Note>
              )}
              {url && (
                <button
                  onClick={() =>
                    native
                      ? Device.open({ url })
                      : window.open(url, "_blank", "noopener,noreferrer")
                  }
                >
                  {t("Official source ↗", "প্রাতিষ্ঠানিক উৎস ↗")}
                </button>
              )}
            </details>
          ))}
        {s.terms.length > 0 && (
          <button
            className="outline"
            onClick={() => apply(s.policy, false, true)}
          >
            {t(
              "Review recalculation under current scale",
              "বর্তমান স্কেলে পুনর্গণনা দেখুন",
            )}
          </button>
        )}
      </Panel>
      <div id="custom">
        <Panel title={t("Custom scale", "নিজস্ব স্কেল")}>
          <div className="grid3">
            <Field
              label={t("Name", "নাম")}
              value={p.name}
              set={(name) => edit({ name })}
            />
            <Field
              decimal
              label={t("Maximum points", "সর্বোচ্চ পয়েন্ট")}
              value={p.max}
              set={(max) => edit({ max })}
            />
            <Select
              label={t("Decimal places", "দশমিক ঘর")}
              value={String(p.precision)}
              options={["0", "1", "2", "3", "4"]}
              set={(v) => edit({ precision: +v })}
            />
          </div>
          <Note>
            {t(
              "Enter descending lower bounds, ending at zero. Each band ends just before the previous minimum. The top includes 100%.",
              "নিম্নসীমা বড় থেকে ছোট লিখুন, শেষে শূন্য। আগের সীমার ঠিক আগে প্রতিটি ধাপ শেষ। প্রথমটিতে ১০০% অন্তর্ভুক্ত।",
            )}
          </Note>
          {p.bands.map((b, i) => (
            <div className="flex" key={i}>
              {(["min", "label", "points"] as const).map((k, j) => (
                <Field
                  maxLength={32}
                  key={k}
                  label={
                    [
                      t("From %", "শুরু %"),
                      t("Grade", "গ্রেড"),
                      t("Points", "পয়েন্ট"),
                    ][j]
                  }
                  decimal={j !== 1}
                  value={b[k]}
                  set={(v) =>
                    edit({
                      bands: p.bands.map((x) =>
                        x === b
                          ? { ...x, [k]: k === "label" ? norm(v) : v }
                          : x,
                      ),
                    })
                  }
                />
              ))}
              <Check
                label={t("Pass", "পাস")}
                value={b.pass}
                set={(pass) =>
                  edit({
                    bands: p.bands.map((x) => (x === b ? { ...x, pass } : x)),
                  })
                }
              />
              {p.bands.length > 2 && (
                <button
                  title={t("Remove band", "ধাপ বাদ")}
                  onClick={() =>
                    edit({ bands: p.bands.filter((x) => x !== b) })
                  }
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          {p.bands.length < 50 && (
            <button
              className="outline"
              onClick={() =>
                edit({
                  bands: [
                    ...p.bands,
                    { label: "", min: "", points: "", pass: false },
                  ],
                })
              }
            >
              + {t("Add band", "ধাপ যোগ")}
            </button>
          )}
          <Check
            label={t(
              "Count failing grades in GPA",
              "অকৃতকার্য গ্রেড জিপিএতে গণনা",
            )}
            value={p.countF}
            set={(countF) => edit({ countF })}
          />
          <RulePicker p={p} set={set} />
          <details>
            <summary>{t("Status rules", "অবস্থার নিয়ম")}</summary>
            {statuses
              .filter((k) => k !== "Non-credit")
              .map((k) => (
                <div className="flex" key={k}>
                  <b>{k}</b>
                  {(["earned", "count"] as const).map((key) => (
                    <Check
                      key={key}
                      label={key === "earned" ? t("Earned", "অর্জিত") : "GPA"}
                      value={p.special[k][key]}
                      set={(v) =>
                        edit({
                          special: {
                            ...p.special,
                            [k]: { ...p.special[k], [key]: v },
                          },
                        })
                      }
                    />
                  ))}
                </div>
              ))}
          </details>
          <Field
            decimal
            label={t("Preview marks", "নমুনা নম্বর")}
            value={sample}
            set={show}
          />
          {ok ? (
            <p>{marks(sample, "100", p).grade ?? "—"}</p>
          ) : (
            <Note error>
              {t(
                "Check bounds, unique labels, maximum points and cap.",
                "সীমা, অনন্য গ্রেড, সর্বোচ্চ পয়েন্ট ও সীমা দেখুন।",
              )}
            </Note>
          )}
          {ok && p.name.trim() && (
            <button className="primary" onClick={() => apply(p, true)}>
              {t("Save & apply", "সংরক্ষণ ও প্রয়োগ")}
            </button>
          )}
        </Panel>
      </div>
    </div>
  );
}
