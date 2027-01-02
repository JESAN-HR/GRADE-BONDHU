import { native } from "./storage";
import { TargetDial } from "./AndroidUI";
import { useState } from "react";
import { CalculationFile } from "./CalculationFile";
import { SemesterGraph, gradeSeries, manualSeries } from "./SemesterGraph";
import D from "decimal.js";
import { Trash2, Plus } from "lucide-react";
import { term, zero, type Balance } from "./model";
import {
  useApp,
  Panel,
  Field,
  Check,
  Select,
  Metrics,
  Note,
  Breakdown,
  Incomplete,
  ruleName,
} from "./ui";
import { Rows, usable } from "./Courses";
import {
  marks,
  norm,
  num,
  pos,
  history,
  opening,
  weighted,
  semester,
  sums,
  combine,
  goal,
  mix,
  exam,
} from "./engine";
function Prior({
  v,
  set,
  actual = false,
}: {
  v: Balance;
  set: (b: Balance) => void;
  actual?: boolean;
}) {
  const { t } = useApp();
  return (
    <>
      <div className="grid2">
        <Field
          decimal
          label={t("Previous GPA credits", "আগের গণনায় ক্রেডিট")}
          value={v.credits}
          set={(credits) => set({ ...v, credits })}
        />
        {actual && (
          <Field
            decimal
            label={t("Previous earned credits", "আগের অর্জিত ক্রেডিট")}
            value={v.earned}
            set={(earned) => set({ ...v, earned })}
          />
        )}
        <Field
          decimal
          label={t("Previous CGPA", "আগের সিজিপিএ")}
          value={v.gpa}
          set={(gpa) => set({ ...v, gpa, quality: "" })}
        />
        <Field
          decimal
          label={t("Or exact quality points", "অথবা নির্ভুল কোয়ালিটি পয়েন্ট")}
          value={v.quality}
          set={(quality) => set({ ...v, quality, gpa: "" })}
        />
      </div>
      <Note>
        {t(
          "Use only one previous measure. Rounded CGPA gives an estimate.",
          "আগের যেকোনো একটি মান দিন। রাউন্ড করা সিজিপিএ থেকে আনুমানিক ফল পাওয়া যায়।",
        )}
      </Note>
    </>
  );
}
const blank = () => ({ gpa: "", gpaCredits: "" });
function Manual() {
  const {
      s: { policy: p },
      t,
    } = useApp(),
    [b, set] = useState(zero),
    [rows, update] = useState([blank()]),
    [courses, toggle] = useState(false),
    [x, edit] = useState(() => term(p));
  const a = opening(b, p),
    r = courses ? (usable(x) ? semester(x) : null) : weighted(rows, p),
    combined = a && r ? combine(sums(a.q, a.c), r) : null;
  return (
    <>
      <Note>
        {t(
          "Separate estimate. Saved records are not added.",
          "আলাদা অনুমান। সংরক্ষিত ফল যোগ হয় না।",
        )}
      </Note>
      <Prior v={b} set={set} />
      <Check
        label={t("Use new courses", "নতুন কোর্স ব্যবহার")}
        value={courses}
        set={toggle}
      />
      <CalculationFile
        sheet={{
          kind: "manual",
          policy: p,
          prior: b,
          term: x,
          courses,
          rows,
        }}
        load={(v) => {
          set(v.prior);
          edit(v.term);
          toggle(v.courses);
          update(v.rows);
        }}
      />
      {courses ? (
        <Rows x={x} set={edit} />
      ) : (
        <>
          {rows.map((v, i) => (
            <div className="flex" key={i}>
              <Field
                decimal
                label={t("New GPA", "নতুন জিপিএ") + " " + (i + 1)}
                value={v.gpa}
                set={(gpa) =>
                  update(rows.map((w) => (v === w ? { ...w, gpa } : w)))
                }
              />
              <Field
                decimal
                label={t("GPA credits", "গণনায় ক্রেডিট")}
                value={v.gpaCredits}
                set={(gpaCredits) =>
                  update(rows.map((w) => (v === w ? { ...w, gpaCredits } : w)))
                }
              />
              {rows.length > 1 && (
                <button
                  title={t("Remove", "বাদ দিন")}
                  onClick={() => update(rows.filter((w) => v !== w))}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          <button
            className="outline"
            onClick={() => update([...rows, blank()])}
          >
            <Plus />
            {t("Add semester", "সেমিস্টার যোগ")}
          </button>
        </>
      )}
      {combined ? (
        <>
          <h2>
            CGPA ·{" "}
            {combined.gpa?.toFixed(p.precision) ??
              t("No graded credits yet", "গ্রেডযুক্ত ক্রেডিট নেই")}
          </h2>
          <p>
            {a!.q.toString()} + {r!.q.toString()} = {combined.q.toString()}{" "}
            {t("quality points over", "কোয়ালিটি পয়েন্ট, মোট")}{" "}
            {combined.c.toString()} {t("credits", "ক্রেডিট")} · {p.name}
          </p>
          {courses && <Breakdown terms={[x]} p={p} original />}
          {!courses && a && (
            <SemesterGraph data={manualSeries(rows, p, a, t)} policy={p} />
          )}
        </>
      ) : (
        <Incomplete />
      )}
    </>
  );
}
export function Overall() {
  const { s, change, t, go } = useApp(),
    [manual, toggle] = useState(false),
    [b, set] = useState(s.balance),
    p = s.policy,
    r = history(s.terms, p, s.balance);
  return (
    <Panel title={t("Overall CGPA", "সামগ্রিক সিজিপিএ")}>
      <Select
        label={t("Data source", "তথ্যের উৎস")}
        value={manual ? "manual" : "records"}
        set={(v) => toggle(v === "manual")}
        options={[
          [
            "records",
            t(
              "Recorded courses + opening balance",
              "সংরক্ষিত কোর্স ও প্রারম্ভিক হিসাব",
            ),
          ],
          ["manual", t("Manual summaries only", "শুধু ম্যানুয়াল সারাংশ")],
        ]}
      />
      {manual ? (
        <Manual />
      ) : (
        <>
          <Metrics r={r} p={p} />
          <SemesterGraph data={gradeSeries(s.terms, p, s.balance)} policy={p} />
          <Breakdown terms={s.terms} p={p} balance={s.balance} />
          <button className="outline" onClick={() => go("/semesters")}>
            {t("Manage semesters", "সেমিস্টার সম্পাদনা")}
          </button>
          <h3>{t("Opening balance", "প্রারম্ভিক হিসাব")}</h3>
          <Note>
            {t(
              "Only include earlier terms missing from records. For a repeat, remove the original contribution here and record that course separately before linking it.",
              "শুধু অনুপস্থিত আগের সেমিস্টার দিন। পুনরায় নেওয়া কোর্সের আগের হিসাব এখান থেকে বাদ দিয়ে আলাদাভাবে সংরক্ষণ করে যুক্ত করুন।",
            )}
          </Note>
          <Prior v={b} set={set} actual />
          {opening(b, p) ? (
            <button
              className="primary"
              onClick={() => {
                if (
                  confirm(
                    t(
                      "Replace the previous balance? Check for duplicates.",
                      "আগের হিসাব বদলাবেন? একই তথ্য দুবার দেবেন না।",
                    ),
                  )
                )
                  change({ balance: b });
              }}
            >
              {t("Save opening balance", "আগের হিসাব সংরক্ষণ")}
            </button>
          ) : (
            <Incomplete />
          )}
        </>
      )}
    </Panel>
  );
}
export function Marks() {
  const {
      s: { policy: p },
      t,
    } = useApp(),
    [v, set] = useState(""),
    [out, max] = useState("100"),
    [point, toggle] = useState(false),
    m = marks(v, out, p),
    next = p.bands[p.bands.findIndex((b) => b.label === m.grade) - 1],
    matching = p.bands.filter((b) => num(v, norm(p.max))?.eq(norm(b.points)));
  return (
    <Panel title={p.name}>
      <Check
        label={t("Look up grade points instead", "পয়েন্ট দিয়ে গ্রেড খুঁজুন")}
        value={point}
        set={toggle}
      />
      <div className="grid2">
        <Field
          decimal
          label={
            point
              ? t("Grade point", "গ্রেড পয়েন্ট")
              : t("Marks earned", "প্রাপ্ত নম্বর")
          }
          value={v}
          set={set}
        />
        {!point && (
          <Field decimal label={t("Maximum", "পূর্ণমান")} value={out} set={max} />
        )}
      </div>
      {point ? (
        <Note>
          {matching.length
            ? matching.map((b) => b.label).join(" / ")
            : t("No exact match", "মিল নেই")}{" "}
          ·{" "}
          {t(
            "Points can have several labels.",
            "একই পয়েন্টের একাধিক গ্রেড থাকতে পারে।",
          )}
        </Note>
      ) : m.state === "ok" ? (
        <>
          <h2>
            {m.grade} · {m.points.toFixed(p.precision)}
          </h2>
          <Note>
            {next
              ? t("Next grade", "পরের গ্রেড") +
                " " +
                next.label +
                " · " +
                next.min +
                "%"
              : t("Top band", "সর্বোচ্চ গ্রেড")}
          </Note>
        </>
      ) : m.state === "invalid" ? (
        <Incomplete />
      ) : null}
      <table>
        <thead>
          <tr>
            <th>{t("Minimum", "সর্বনিম্ন")} %</th>
            <th>{t("Grade", "গ্রেড")}</th>
            <th>{t("Points", "পয়েন্ট")}</th>
          </tr>
        </thead>
        <tbody>
          {p.bands.map((b) => {
            const hit = point ? matching.includes(b) : b.label === m.grade;
            return (
              <tr className={hit ? "selected" : ""} key={b.label}>
                <td>
                  {hit ? "✓ " : ""}
                  {b.min}
                </td>
                <td>{b.label}</td>
                <td>{b.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Panel>
  );
}
export function Target() {
  const { s, t } = useApp(),
    p = s.policy,
    [manual, toggle] = useState(!s.terms.length),
    [b, set] = useState(zero),
    [future, credits] = useState("15"),
    [target, want] = useState(
      native ? new D(norm(p.max)).mul(0.875).toFixed(p.precision) : "",
    ),
    [list, split] = useState("");
  const a = opening(b, p),
    current = manual
      ? a
        ? sums(a.q, a.c)
        : null
      : history(s.terms, p, s.balance),
    cs = list
      .trim()
      .split(/[,\s]+/)
      .map(pos),
    specific =
      list.trim() && cs.length <= 120 && cs.every((v) => v !== null)
        ? (cs as D[])
        : null;
  const g =
      current &&
      goal(
        current,
        list.trim() ? (specific ? D.sum(...specific).toString() : "") : future,
        target,
        p,
      ),
    suggest =
      g && specific
        ? mix(specific, g.need, p)
        : native && g && !list.trim() && num(future)?.eq(15)
          ? mix(
              Array.from({ length: 5 }, () => new D(3)),
              g.need,
              p,
            )
          : null;
  return (
    <Panel title={t("Target CGPA", "লক্ষ্য সিজিপিএ")}>
      {native && (
        <TargetDial
          target={target}
          want={want}
          minimum={g?.minimum}
          maximum={g?.maximum}
        />
      )}
      {native && g?.minimum === null && (
        <Note error>
          {t("Unreachable in these credits", "এই ক্রেডিটে অসম্ভব")}
        </Note>
      )}
      {native && suggest && (
        <div className="suggestion">
          <b>
            {specific
              ? t("One possible mix", "সম্ভাব্য গ্রেড")
              : t(
                  "Example for five 3-credit courses",
                  "৩ ক্রেডিটের পাঁচটি কোর্সের উদাহরণ",
                )}
          </b>
          <div>
            {suggest.map((v, i) => (
              <span key={i}>{v}</span>
            ))}
          </div>
        </div>
      )}
      <Check
        label={t("Enter current totals manually", "বর্তমান হিসাব নিজে দিন")}
        value={manual}
        set={toggle}
      />
      {manual ? (
        <Prior v={b} set={set} />
      ) : (
        <p>CGPA · {current?.gpa?.toFixed(p.precision) ?? "—"}</p>
      )}
      <div className="grid2">
        <Field decimal label={t("Target", "লক্ষ্য")} value={target} set={want} />
        {!list.trim() && (
          <Field
            decimal
            label={t("Future GPA credits", "ভবিষ্যৎ ক্রেডিট")}
            value={future}
            set={credits}
          />
        )}
      </div>
      <Field
        label={t(
          "Or list future course credits, separated by spaces",
          "অথবা স্পেস দিয়ে কোর্সের ক্রেডিট লিখুন",
        )}
        placeholder="3 3 1.5"
        value={list}
        set={split}
      />
      {!g ? (
        <Incomplete />
      ) : (
        <>
          <h2>
            {g.guaranteed
              ? t("Already guaranteed", "ইতিমধ্যে নিশ্চিত")
              : g.minimum === null
                ? t("Unreachable in these credits", "এই ক্রেডিটে অসম্ভব")
                : t("Minimum average", "সর্বনিম্ন গড়") + " · " + g.minimum}
          </h2>
          <p>
            {t("Maximum possible CGPA", "সর্বোচ্চ সম্ভব সিজিপিএ")} · {g.maximum}
          </p>
          {g.minimum === null && g.more && (
            <p>
              {t(
                "Minimum total future credits at full points",
                "পূর্ণ পয়েন্টে ভবিষ্যতে মোট ন্যূনতম ক্রেডিট",
              )}{" "}
              · {g.more}
            </p>
          )}
          {!native && suggest && (
            <p>
              {t(
                "One verified mix in course order",
                "কোর্সের ক্রমে একটি সম্ভাব্য সমন্বয়",
              )}{" "}
              · {suggest.join(", ")}
            </p>
          )}
          <Note>
            {t(
              "Continuous minimum, rounded up. Actual grades are discrete. Assumes all future credits count and no repeats.",
              "ন্যূনতম গড় উপরে রাউন্ড করা। গ্রেড নির্দিষ্ট ধাপে হয়। সব ক্রেডিট গণ্য ও পুনরাবৃত্তি নেই ধরা হয়েছে।",
            )}
          </Note>
        </>
      )}
    </Panel>
  );
}
export function Final() {
  const { t } = useApp(),
    [weightedMode, toggle] = useState(false),
    [earned, set] = useState(""),
    [weight, w] = useState("50"),
    [out, m] = useState("50"),
    [target, goal] = useState("80"),
    [step, inc] = useState("1");
  const row = (name: string) => ({ name, mark: "", max: "100", weight: "" });
  const [parts, edit] = useState(() => [row(t("Midterm", "মধ্যবর্তী পরীক্ষা"))]);
  const add = [
    t("Quiz", "কুইজ"),
    t("Lab", "ল্যাব"),
    t("Assignment", "অ্যাসাইনমেন্ট"),
    t("Attendance", "উপস্থিতি"),
    t("Other", "অন্যান্য"),
  ];
  let e = num(earned, 100),
    fw = out;
  if (weightedMode) {
    e = new D(0);
    fw = weight;
    let sum = num(weight, 100);
    for (const r of parts) {
      const a = marks(r.mark, r.max),
        k = num(r.weight, 100, true);
      if (!k || !sum || a.state !== "ok" || !r.name.trim()) {
        e = null;
        break;
      }
      sum = sum.add(k);
      e = e.add(a.percent.mul(k).div(100));
    }
    if (!sum?.eq(100)) e = null;
  }
  const r = e && exam(e, fw, out, target, step);
  return (
    <Panel title={t("Final exam marks", "ফাইনাল পরীক্ষার নম্বর")}>
      <Check
        label={t("Use weighted components", "ওজন অনুযায়ী অংশ ভাগ")}
        value={weightedMode}
        set={toggle}
      />
      {weightedMode ? (
        <>
          <Note>
            {t(
              "Set your own weights including the final. Total must equal 100%.",
              "ফাইনালসহ নিজস্ব ওজন দিন। যোগফল ১০০% হতে হবে।",
            )}
          </Note>
          {parts.map((r, i) => (
            <div className="flex" key={i}>
              {(["name", "mark", "max", "weight"] as const).map((k, j) => (
                <Field
                  key={k}
                  decimal={j > 0}
                  label={
                    [
                      t("Name", "নাম"),
                      t("Marks", "নম্বর"),
                      t("Out of", "পূর্ণমান"),
                      t("Weight", "ওজন") + " %",
                    ][j]
                  }
                  value={r[k]}
                  set={(v) =>
                    edit(parts.map((x) => (x === r ? { ...r, [k]: v } : x)))
                  }
                />
              ))}
              <button
                title={t("Remove", "বাদ দিন")}
                onClick={() => edit(parts.filter((x) => x !== r))}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          <div className="flex">
            {add.map((a) => (
              <button key={a} onClick={() => edit([...parts, row(a)])}>
                + {a}
              </button>
            ))}
          </div>
          <Field
            decimal
            label={t("Final weight", "ফাইনালের ওজন") + " %"}
            value={weight}
            set={w}
          />
        </>
      ) : (
        <Field
          decimal
          label={t(
            "Points already earned out of 100",
            "১০০ এর মধ্যে ইতিমধ্যে প্রাপ্ত",
          )}
          value={earned}
          set={set}
        />
      )}
      <div className="grid3">
        <Field
          decimal
          label={
            weightedMode
              ? t("Final out of", "ফাইনালের পূর্ণমান")
              : t("Remaining points out of 100", "১০০ এর মধ্যে বাকি")
          }
          value={out}
          set={m}
        />
        <Field
          decimal
          label={t("Target", "লক্ষ্য") + " %"}
          value={target}
          set={goal}
        />
        <Field
          decimal
          label={t("Mark increment", "নম্বরের ধাপ")}
          value={step}
          set={inc}
        />
      </div>
      {num(fw)?.eq(0) ? (
        <Note error>
          {t(
            "The final has no weight. It cannot change the result.",
            "ফাইনালের ওজন শূন্য। ফল বদলাবে না।",
          )}
        </Note>
      ) : r ? (
        <>
          <h2>
            {r.achieved
              ? t("Already achieved", "অর্জিত")
              : r.impossible
                ? t("Impossible", "অসম্ভব")
                : r.raw.toString() + " / " + out}
          </h2>
          <Note>
            {t(
              "Required before mark increments",
              "ধাপ অনুযায়ী বাড়ানোর আগে দরকার",
            )}{" "}
            · {r.percent.toFixed(2, D.ROUND_CEIL)}%
          </Note>
        </>
      ) : (
        <Incomplete />
      )}
    </Panel>
  );
}
export { ruleName };
