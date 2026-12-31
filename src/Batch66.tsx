import { useState } from "react";
import { BookOpen, Save, CheckCircle2, ArrowRight } from "lucide-react";
import {
  semesters,
  planned,
  label,
  batchTerm,
  batchDraft,
  type Template,
} from "./batchCatalog";
import { clean, usable } from "./Courses";
import { history, semester, validLinks } from "./engine";
import { term, now, type Term } from "./model";
import { Panel, Note, Select, result, useApp } from "./ui";

export default function Batch66() {
  const { s, t, go } = useApp();
  const saved = (name: string) =>
    s.terms.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
  const [selected, select] = useState(
    () =>
      (
        semesters.find((entry) => batchDraft(s.draft, entry)) ??
        semesters.find((entry) => !saved(entry.name)) ??
        semesters[0]
      ).name,
  );
  const active = semesters.find((entry) => entry.name === selected)!;
  return (
    <>
      <div className="intro">
        <div>
          <h1>{t("Batch 66 Cse", "ব্যাচ ৬৬ সিএসই")}</h1>
          <p>
            {t(
              "Daffodil International University · Choose a semester and enter your grades.",
              "ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি · সেমিস্টার বেছে নিয়ে নিজের গ্রেড দিন।",
            )}
          </p>
        </div>
        <button className="outline" onClick={() => go("/semesters")}>
          <BookOpen />
          {t("My semesters", "আমার সেমিস্টার")}
        </button>
      </div>
      <div className="stack">
        <Panel className="batch-picker">
          <Select
            label={t("Semester", "সেমিস্টার")}
            value={selected}
            set={select}
            options={semesters.map(
              (x) =>
                [
                  x.name,
                  x.name +
                    (saved(x.name)
                      ? t(" · Saved", " · সংরক্ষিত")
                      : batchDraft(s.draft, x)
                        ? t(" · Draft", " · খসড়া")
                        : ""),
                ] as const,
            )}
          />
          <div>
            <strong>
              {active.courses.length} {t("courses", "কোর্স")} ·{" "}
              {active.courses.reduce((sum, c) => sum + c.credits, 0)}{" "}
              {t("credits", "ক্রেডিট")}
            </strong>
            <p>
              {t(
                "Course codes, names and credits are filled in.",
                "কোর্স কোড, নাম ও ক্রেডিট দেওয়া আছে।",
              )}
            </p>
          </div>
        </Panel>
        {active.name === "Fall 2026" && (
          <Note>
            {t(
              "CSE499 · FYDP (Title Defense) will be graded at graduation. Its 1 credit is excluded from Fall 2026.",
              "CSE499 · FYDP (Title Defense) এর ফল ডিগ্রির শেষ পর্যায়ে প্রকাশ হবে। ফল ২০২৬-এর হিসাবে এই ১ ক্রেডিট ধরা হয়নি।",
            )}
          </Note>
        )}
        <GradeEntry key={selected} template={active} saved={saved(selected)} />
        <details>
          <summary>{t("Planned semesters", "পরিকল্পিত সেমিস্টার")}</summary>
          <p>{planned.join(" · ")}</p>
          <Note>
            {t(
              "Course lists for these semesters are not available yet.",
              "এই সেমিস্টারগুলোর কোর্স তালিকা এখনও পাওয়া যায়নি।",
            )}
          </Note>
        </details>
      </div>
    </>
  );
}

function GradeEntry({ template, saved }: { template: Template; saved?: Term }) {
  const { s, t, go, change } = useApp();
  const [blank] = useState(() => batchTerm(template, s.policy));
  const resumed = batchDraft(s.draft, template);
  const x = resumed ?? blank;
  const graded = x.rows.filter((c) => c.letter).length;
  const terms = [...s.terms, x];
  const combined = history(terms, s.policy, s.balance);
  const compatible = combined && terms.length <= 160 && validLinks(terms);
  const ready = usable(x) && compatible;
  function update(next: Term) {
    if (
      !resumed &&
      (s.draft.name || s.draft.session || clean(s.draft).rows.length) &&
      !confirm(
        t(
          "Replace your current Semester GPA draft? Save it first if you want to keep it.",
          "বর্তমান সেমিস্টার জিপিএ খসড়া বদলে দেবেন? রাখতে চাইলে আগে সংরক্ষণ করুন।",
        ),
      )
    )
      return false;
    change({ draft: { ...next, updated: now() } });
    return true;
  }
  function save() {
    if (!ready || saved) return;
    change({
      terms: [...s.terms, { ...x, updated: now() }],
      draft: term(s.policy, 3),
    });
  }
  if (saved)
    return (
      <Panel
        title={
          <>
            <CheckCircle2 />
            {saved.name}
          </>
        }
        action={<span className="badge">{t("Saved", "সংরক্ষিত")}</span>}
      >
        <p>
          {t(
            "This semester is already in My semesters. You can review or edit it there.",
            "এই সেমিস্টারটি আগেই সংরক্ষিত হয়েছে। আমার সেমিস্টার থেকে দেখুন বা পরিবর্তন করুন।",
          )}
        </p>
        <div className="line">
          <b>GPA · {result(semester(saved), saved.policy, t)}</b>
          <b>
            CGPA · {result(history(s.terms, s.policy, s.balance), s.policy, t)}
          </b>
        </div>
        <details>
          <summary>
            {t("View batch course list", "ব্যাচের কোর্স তালিকা দেখুন")}
          </summary>
          {template.courses.map((c) => (
            <p className="line" key={c.code}>
              {label(c)} · {c.credits} {t("credits", "ক্রেডিট")}
            </p>
          ))}
        </details>
        <button className="primary" onClick={() => go("/semesters")}>
          {t("Review saved semesters", "সংরক্ষিত সেমিস্টার দেখুন")}
          <ArrowRight />
        </button>
      </Panel>
    );
  return (
    <div className="split">
      <Panel
        title={template.name}
        action={
          <span className="badge">
            {graded} / {x.rows.length} {t("graded", "গ্রেড দেওয়া হয়েছে")}
          </span>
        }
      >
        {template.courses.map((c, i) => (
          <div className="batch-row" key={c.code}>
            <div>
              <small>
                {c.code} · {c.credits} {t("credits", "ক্রেডিট")}
              </small>
              <strong>{c.name}</strong>
            </div>
            <select
              aria-label={c.code + " " + t("grade", "গ্রেড")}
              value={x.rows[i].letter}
              onChange={(event) => {
                const letter = event.target.value;
                update({
                  ...x,
                  rows: x.rows.map((r, index) =>
                    index === i ? { ...r, letter } : r,
                  ),
                });
              }}
            >
              <option value="">{t("Grade", "গ্রেড")}</option>
              {x.policy.bands.map((b) => (
                <option key={b.label} value={b.label}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </Panel>
      <Panel className="batch-result" title={t("Your results", "আপনার ফলাফল")}>
        <div className="batch-totals" aria-live="polite">
          <div>
            {t("Semester GPA", "সেমিস্টার জিপিএ")}
            <strong>
              {semester(x).gpa?.toFixed(x.policy.precision) ?? "—"}
            </strong>
          </div>
          <div>
            {t("Overall CGPA", "সামগ্রিক সিজিপিএ")}
            <strong>{combined?.gpa?.toFixed(s.policy.precision) ?? "—"}</strong>
          </div>
        </div>
        <p>
          {x.policy.name} ·{" "}
          {t(
            "Includes saved results and the grades entered here.",
            "সংরক্ষিত ফলাফল ও এখানে দেওয়া গ্রেডসহ হিসাব।",
          )}
        </p>
        <button className="primary wide" disabled={!ready} onClick={save}>
          <Save />
          {t("Save semester", "সেমিস্টার সংরক্ষণ")}
        </button>
        {!compatible && (
          <Note error>
            {t(
              "Check your grading scale, semester limit and previous credits.",
              "গ্রেডিং স্কেল, সেমিস্টার সীমা ও আগের ক্রেডিট দেখুন।",
            )}
          </Note>
        )}
        <Note>
          {t(
            "Grades use your Semester GPA draft. Save each semester before starting the next.",
            "গ্রেডগুলো সেমিস্টার জিপিএ খসড়ায় থাকে। পরের সেমিস্টার শুরুর আগে সংরক্ষণ করুন।",
          )}
        </Note>
        <button
          className="outline"
          onClick={() => {
            if (update(x)) go("/semester-gpa");
          }}
        >
          {t("Edit courses or enter marks", "কোর্স বদলান বা নম্বর দিন")}
          <ArrowRight />
        </button>
      </Panel>
    </div>
  );
}
