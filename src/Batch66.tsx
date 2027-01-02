import { native } from "./storage";
import { GradeButton } from "./AndroidUI";
import { useState } from "react";
import { BookOpen, Save, CheckCircle2, ArrowRight } from "lucide-react";
import {
  templates,
  majors,
  majorById,
  electiveTerm,
  isTitle,
  titleTerm,
  label,
  batchTerm,
  batchDraft,
  gradedTerm,
  type Template,
} from "./batchCatalog";
import { MajorChoices, PlanDetails, MajorPlan } from "./BatchPlan";
import { clean, usable } from "./Courses";
import { history, semester, validLinks } from "./engine";
import { course, term, now, type Term } from "./model";
import { Panel, Note, Select, result, useApp } from "./ui";

export default function Batch66() {
  const { s, t, go, prefs } = useApp();
  const saved = (name: string) =>
    s.terms.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
  const major = majorById(s.prefs.batchMajor);
  const list = templates(major?.id);
  const [selected, select] = useState(
    () =>
      (
        list.find((x) => batchDraft(s.draft, x)) ??
        list.find((x) => !saved(x.name)) ??
        list[0]
      ).name,
  );
  const active = list.find((x) => x.name === selected)!;
  const needsMajor = electiveTerm(selected) && !major;
  const changeMajor = (id: string) => prefs({ batchMajor: id });
  const count = active.courses.length + (needsMajor ? 2 : 0);
  const credits =
    active.courses.reduce((sum, c) => sum + c.credits, 0) +
    (needsMajor ? 6 : 0);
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
            options={list.map(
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
          <Select
            label={t("Major", "মেজর")}
            value={major?.id ?? ""}
            set={changeMajor}
            options={[
              ["", t("Choose a major", "মেজর বেছে নিন")],
              ...majors.map((m) => [m.id, m.name] as const),
            ]}
          />
          <div>
            <strong>
              {count} {t("courses", "কোর্স")} · {credits}{" "}
              {t("credits", "ক্রেডিট")}
            </strong>
            <small>
              {electiveTerm(selected)
                ? t("Includes two major electives", "মেজরের দুটি ইলেক্টিভসহ")
                : t("Common to all majors", "সব মেজরের জন্য একই")}
            </small>
          </div>
        </Panel>
        {needsMajor ? (
          <MajorChoices select={changeMajor} />
        ) : (
          <>
            {selected === titleTerm && (
              <Note>
                {t(
                  "CSE499 is optional. Leave it pending to count 13.5 credits, or enter a grade to count all 14.5.",
                  "CSE499 ঐচ্ছিক। ফল না এলে ফাঁকা রাখুন, ১৩.৫ ক্রেডিট ধরা হবে। গ্রেড দিলে ১৪.৫ ক্রেডিট ধরা হবে।",
                )}
              </Note>
            )}
            <GradeEntry
              key={selected + (electiveTerm(selected) ? major?.id : "")}
              template={active}
              saved={saved(selected)}
            />
            <PlanDetails template={active} />
          </>
        )}
        {major && (
          <details>
            <summary>
              {t("My major electives", "আমার মেজরের ইলেক্টিভ")} · {major.name}
            </summary>
            <MajorPlan id={major.id} />
            <Note>
              {t(
                "Electives are provisional for Batch 66. Changing your major keeps saved semesters unchanged.",
                "ব্যাচ ৬৬-এর ইলেক্টিভ পরিবর্তন হতে পারে। মেজর বদলালেও সংরক্ষিত সেমিস্টার অপরিবর্তিত থাকবে।",
              )}
            </Note>
          </details>
        )}
      </div>
    </>
  );
}

function GradeEntry({ template, saved }: { template: Template; saved?: Term }) {
  const { s, t, go, change } = useApp();
  const [blank] = useState(() => batchTerm(template, s.policy));
  const resumed = batchDraft(s.draft, template, blank);
  const x = resumed ?? blank;
  const graded = x.rows.filter((c) => c.letter).length;
  const included = gradedTerm(x, template);
  const terms = [...s.terms, included];
  const combined = history(terms, s.policy, s.balance);
  const compatible = combined && terms.length <= 160 && validLinks(terms);
  const ready = usable(included) && compatible;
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
      terms: [...s.terms, { ...included, updated: now() }],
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
        {saved.name === titleTerm &&
          !saved.rows.some((row) => /CSE[- ]?499/i.test(row.name)) && (
            <AddTitle saved={saved} template={template} />
          )}
        <div className="line">
          <b>GPA · {result(semester(saved), saved.policy, t)}</b>
          <b>
            CGPA · {result(history(s.terms, s.policy, s.balance), s.policy, t)}
          </b>
        </div>
        <details>
          <summary>{t("View saved courses", "সংরক্ষিত কোর্স দেখুন")}</summary>
          {saved.rows.map((c) => (
            <p className="line" key={c.id}>
              {c.name} · {c.credits} {t("credits", "ক্রেডিট")}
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
            {native ? (
              <GradeButton
                title={c.name}
                credits={String(c.credits)}
                policy={x.policy}
                value={x.rows[i].letter}
                placeholder={
                  isTitle(template.name, c)
                    ? t("Pending", "অপেক্ষমাণ")
                    : undefined
                }
                apply={(letter) =>
                  update({
                    ...x,
                    rows: x.rows.map((r, index) =>
                      index === i ? { ...r, letter } : r,
                    ),
                  })
                }
              />
            ) : (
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
                <option value="">
                  {isTitle(template.name, c)
                    ? t("Pending", "অপেক্ষমাণ")
                    : t("Grade", "গ্রেড")}
                </option>
                {x.policy.bands.map((b) => (
                  <option key={b.label} value={b.label}>
                    {b.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </Panel>
      <Panel className="batch-result" title={t("Your results", "আপনার ফলাফল")}>
        <div className="batch-totals" aria-live="polite">
          <div>
            {t("Semester GPA", "সেমিস্টার জিপিএ")}
            <strong>
              {semester(included).gpa?.toFixed(x.policy.precision) ?? "—"}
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
            if (update(included)) go("/semester-gpa");
          }}
        >
          {t("Edit courses or enter marks", "কোর্স বদলান বা নম্বর দিন")}
          <ArrowRight />
        </button>
      </Panel>
    </div>
  );
}

function AddTitle({ saved, template }: { saved: Term; template: Template }) {
  const { s, t, change } = useApp();
  const [grade, pick] = useState("");
  const subject = template.courses.find((c) => isTitle(template.name, c));
  if (!subject || saved.rows.length >= 120) return null;
  function apply() {
    if (
      !grade ||
      !subject ||
      !confirm(
        t(
          "Add 1 credit for Title Defense to this saved semester?",
          "এই সেমিস্টারে টাইটেল ডিফেন্সের ১ ক্রেডিট যোগ করবেন?",
        ),
      )
    )
      return;
    const row = course({ name: label(subject), credits: "1", letter: grade });
    const terms = s.terms.map((x) =>
      x.id === saved.id ? { ...x, rows: [...x.rows, row], updated: now() } : x,
    );
    if (validLinks(terms) && history(terms, s.policy, s.balance))
      change({ terms });
  }
  return (
    <div className="stack">
      <Select
        label="CSE499 · FYDP (Title Defense)"
        value={grade}
        set={pick}
        options={[
          ["", t("Pending", "অপেক্ষমাণ")],
          ...saved.policy.bands.map((b) => b.label),
        ]}
      />
      <button className="outline" disabled={!grade} onClick={apply}>
        {t("Add Title Defense grade", "টাইটেল ডিফেন্সের গ্রেড যোগ করুন")}
      </button>
    </div>
  );
}
