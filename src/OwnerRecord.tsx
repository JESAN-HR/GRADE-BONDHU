import { batchTerm, templates, majorById, electiveTerm } from "./batchCatalog";
import { MajorPlan, PlanDetails } from "./BatchPlan";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { z } from "zod";
import { course, term, ugc, type Term } from "./model";
import {
  semester,
  history,
  evaluate,
  goal,
  validLinks,
  weighted,
  combine,
  type Total,
  validScale,
} from "./engine";
import { Panel, Field, Select, Note, Check, useApp } from "./ui";
import { Rows, RulePicker, clean, usable } from "./Courses";
import { SemesterGraph, gradeSeries } from "./SemesterGraph";
import "./owner-record.css";

const label = z.string().min(1).max(240);
const grade = z.number().min(0).max(4);
const schema = z.strictObject({
  degreeCredits: z.number().positive(),
  major: z.string().max(32).optional(),
  completedSemesters: z
    .array(
      z.strictObject({
        name: label,
        portalSgpa: grade,
        courses: z
          .array(
            z.strictObject({
              code: label,
              name: label,
              credits: z.number().positive(),
              grade: label,
              gradePoint: grade,
              provisional: z.boolean().optional(),
            }),
          )
          .min(1)
          .max(120),
      }),
    )
    .min(1)
    .max(60),
  plannedSemesters: z.array(label).max(60),
});
export function parseRecord(input: unknown) {
  const record = schema.parse(input);
  const terms = record.completedSemesters.map((s) => ({
    ...term(ugc, 0),
    name: s.name,
    rows: s.courses.map((c) => {
      const row = course({
        name: c.name,
        letter: c.grade,
        credits: String(c.credits),
      });
      const grade = evaluate(row, ugc);
      if (grade.state !== "ok" || !grade.points.eq(c.gradePoint))
        throw Error("Invalid course");
      return row;
    }),
  }));
  const publishedTerms = terms.map((term, i) => ({
    ...term,
    rows: term.rows.filter(
      (_, j) => !record.completedSemesters[i].courses[j].provisional,
    ),
  }));
  const publishedRecord = {
    ...record,
    completedSemesters: record.completedSemesters.map((s) => ({
      ...s,
      courses: s.courses.filter((c) => !c.provisional),
    })),
  };
  const view = (record: z.infer<typeof schema>, terms: Term[]) => ({
    record,
    terms,
    total: history(terms, ugc)!,
    graph: gradeSeries(terms, ugc),
  });
  return {
    ...view(record, terms),
    published: view(publishedRecord, publishedTerms),
  };
}
export type OwnerData = ReturnType<typeof parseRecord>;
export function OwnerRecord({
  data,
  lock,
}: {
  data: OwnerData;
  lock: () => void;
}) {
  const { t } = useApp(),
    [target, setTarget] = useState("");
  const [includeEstimate, setInclude] = useState(true);
  const { record, terms, total, graph } = includeEstimate
    ? data
    : data.published;
  const provisional = data.record.completedSemesters
    .flatMap((s) => s.courses)
    .find((c) => c.provisional);
  const major = majorById(record.major);
  const list = templates(major?.id);
  const names = record.plannedSemesters.length ? record.plannedSemesters : [""];
  const [selected, select] = useState(names[0]);
  const start = (name: string) => {
    const template = list.find((x) => x.name === name);
    const draft =
      template && (!electiveTerm(name) || major)
        ? batchTerm(template, ugc)
        : { ...term(ugc, 1), name };
    return { draft, mode: "courses", gpa: "", gpaCredits: "" };
  };
  const [plans, setPlans] = useState(() => names.map(start));
  const index = names.indexOf(selected);
  const active = plans[index];
  const { draft, mode, gpa, gpaCredits } = active;
  function update(change: Partial<typeof active>) {
    setPlans((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...change } : item)),
    );
  }
  const edit = (draft: Term) => update({ draft });
  const manual = mode === "summary";
  const linked = validLinks([...terms, clean(draft)]);
  const preview = [...graph];
  const completed = [...terms];
  const summaries: Total[] = [];
  const includedNames: string[] = [];
  let current: Total | null = null,
    projected: Total | null = null;
  for (const [i, item] of plans.entries()) {
    if (i > index) break;
    const next = clean(item.draft);
    const summary = item.mode === "summary";
    const score = summary
      ? weighted([{ gpa: item.gpa, gpaCredits: item.gpaCredits }], ugc)
      : usable(next) &&
          validLinks([...completed, next]) &&
          validScale(next.policy)
        ? semester(next)
        : null;
    if (!score) continue;
    if (summary) summaries.push(score);
    else completed.push(next);
    const aggregate = history(completed, next.policy);
    if (!aggregate) continue;
    const cumulative = combine(aggregate, ...summaries);
    const name = item.draft.name || t("New semester", "নতুন সেমিস্টার");
    includedNames.push(name);
    preview.push({
      label: name + " · " + t("Estimate", "অনুমান"),
      sgpa: score.gpa,
      cgpa: cumulative.gpa,
    });
    if (i === index) {
      current = score;
      projected = cumulative;
    }
  }
  const selectedTemplate = list.find((x) => x.name === selected);
  const remaining = total.e.neg().plus(record.degreeCredits);
  const estimate = goal(total, remaining.toString(), target);
  const credits = t("credits", "ক্রেডিট");
  return (
    <div className="stack owner-record">
      <Panel
        title={t("My academic record", "আমার শিক্ষার ফলাফল")}
        action={
          <button className="outline" onClick={lock}>
            <LockKeyhole />
            {t("Lock", "লক করুন")}
          </button>
        }
      >
        {major && <MajorPlan id={major.id} />}
        {provisional && (
          <div className="owner-assumption">
            <Check
              label={
                t(
                  "Include provisional Title Defense grade",
                  "টাইটেল ডিফেন্সের সম্ভাব্য গ্রেড ধরুন",
                ) +
                " · " +
                provisional.grade +
                " (" +
                provisional.gradePoint.toFixed(2) +
                ")"
              }
              value={includeEstimate}
              set={setInclude}
            />
            <p>
              {t("Published results only", "শুধু প্রকাশিত ফলাফল")} · CGPA{" "}
              {data.published.total.gpa?.toFixed(2)} ·{" "}
              {data.published.total.c.toString()} {credits}.{" "}
              {t(
                "Switch off to use the published grades throughout.",
                "শুধু প্রকাশিত ফল অনুযায়ী সব হিসাব দেখতে বন্ধ করুন।",
              )}
            </p>
          </div>
        )}
        <div className="owner-overview">
          <div>
            <span>
              {provisional && includeEstimate
                ? t("Estimated CGPA", "সম্ভাব্য সিজিপিএ")
                : "CGPA"}
            </span>
            <strong>{total.gpa?.toFixed(2) ?? "—"}</strong>
          </div>
          <div>
            <span>
              {provisional && includeEstimate
                ? t("Projected credits", "সম্ভাব্য ক্রেডিট")
                : t("Earned credits", "অর্জিত ক্রেডিট")}
            </span>
            <strong>
              {total.e.toString()} / {record.degreeCredits}
            </strong>
          </div>
          <div>
            <span>{t("Remaining credits", "বাকি ক্রেডিট")}</span>
            <strong>{remaining.toString()}</strong>
          </div>
          <div>
            <span>{t("Quality points", "কোয়ালিটি পয়েন্ট")}</span>
            <strong>{total.q.toString()}</strong>
          </div>
        </div>
        <Note>
          {t(
            terms.length +
              " completed semesters loaded. The planner includes earlier terms with complete estimates. Your inputs clear when you leave or switch tabs.",
            terms.length +
              "টি সেমিস্টারের ফল লোড হয়েছে। আগের সেমিস্টারগুলোর সম্পূর্ণ অনুমানও হিসাবে যুক্ত হবে। পাতা বা ট্যাব বদলালে আনুমানিক হিসাব মুছে যাবে।",
          )}
        </Note>
      </Panel>
      <Panel
        className="owner-calc"
        title={t("Semester planner", "সেমিস্টার পরিকল্পনা")}
      >
        {names.length > 1 && (
          <Select
            label={t("Planned semester", "পরিকল্পিত সেমিস্টার")}
            value={selected}
            set={select}
            options={names}
          />
        )}
        {selectedTemplate && major && (
          <PlanDetails template={selectedTemplate} />
        )}
        <div className="grid2">
          <Field
            label={t("Semester name", "সেমিস্টারের নাম")}
            value={draft.name}
            set={(name) => edit({ ...draft, name })}
          />
          <Select
            label={t("Calculate using", "হিসাবের পদ্ধতি")}
            value={mode}
            set={(mode) => update({ mode })}
            options={[
              ["courses", t("Individual courses", "আলাদা কোর্স")],
              ["summary", t("SGPA and credits", "এসজিপিএ ও ক্রেডিট")],
            ]}
          />
        </div>
        {manual ? (
          <div className="grid2">
            <Field
              decimal
              label={t("New semester GPA", "নতুন সেমিস্টারের জিপিএ")}
              value={gpa}
              set={(gpa) => update({ gpa })}
            />
            <Field
              decimal
              label={t("New GPA credits", "নতুন জিপিএ ক্রেডিট")}
              value={gpaCredits}
              set={(gpaCredits) => update({ gpaCredits })}
            />
          </div>
        ) : (
          <>
            <Rows key={draft.id} x={draft} set={edit} prior={terms} />
            {draft.rows.some((r) => r.repeat) && (
              <RulePicker
                p={draft.policy}
                set={(policy) => edit({ ...draft, policy })}
              />
            )}
            {!linked && (
              <Note error>
                {t(
                  "Select each earlier course only once.",
                  "প্রতিটি আগের কোর্স একবারই বেছে নিন।",
                )}
              </Note>
            )}
          </>
        )}
        {includedNames.length > 0 && (
          <p>
            {t("Complete estimates included", "সম্পূর্ণ অনুমান যুক্ত হয়েছে")} ·{" "}
            {includedNames.join(" + ")}
          </p>
        )}
        <div className="owner-preview" aria-live="polite">
          <div>
            {t("New semester GPA", "নতুন সেমিস্টারের জিপিএ")}
            <strong>{current?.gpa?.toFixed(2) ?? "—"}</strong>
          </div>
          <div>
            {t("Projected overall CGPA", "সম্ভাব্য সামগ্রিক সিজিপিএ")}
            <strong>{projected?.gpa?.toFixed(2) ?? "—"}</strong>
          </div>
        </div>
        {projected ? (
          <p>
            {projected.q.toString()} {t("quality points", "কোয়ালিটি পয়েন্ট")} ÷{" "}
            {projected.c.toString()} {credits} ·{" "}
            {t("Your saved record is unchanged.", "সংরক্ষিত ফল অপরিবর্তিত আছে।")}
          </p>
        ) : (
          <Note>
            {t(
              "Enter grades and credits to see both results.",
              "দুটি ফল দেখতে গ্রেড ও ক্রেডিট দিন।",
            )}
          </Note>
        )}
        <button
          className="outline"
          onClick={() => {
            update(start(selected));
          }}
        >
          {t("Clear estimate", "অনুমান মুছুন")}
        </button>
      </Panel>
      <Panel>
        <SemesterGraph data={preview} policy={ugc} />
      </Panel>
      <Panel
        title={
          t("Course results", "কোর্সের ফলাফল") +
          " · " +
          terms.reduce((n, x) => n + x.rows.length, 0)
        }
      >
        {record.completedSemesters.map((s, i) => {
          const totals = semester(terms[i]);
          return (
            <details key={i} className="owner-term">
              <summary>
                {s.name}{" "}
                <span>
                  {s.courses.some((c) => c.provisional)
                    ? t("Estimated SGPA", "সম্ভাব্য এসজিপিএ")
                    : "SGPA"}{" "}
                  {totals.gpa?.toFixed(2)} · {totals.c.toString()} {credits}
                </span>
              </summary>
              <p>
                {t("University SGPA", "বিশ্ববিদ্যালয়ের এসজিপিএ")}{" "}
                {s.portalSgpa.toFixed(2)} ·{" "}
                {t("Calculated SGPA", "হিসাব করা এসজিপিএ")}{" "}
                {totals.gpa?.toFixed(2)} ·{" "}
                {t("CGPA to date", "তখন পর্যন্ত সিজিপিএ")}{" "}
                {graph[i].cgpa?.toFixed(2)}
              </p>
              <ul>
                {s.courses.map((c, j) => (
                  <li key={j}>
                    <div>
                      <small>{c.code}</small>
                      <strong>{c.name}</strong>
                      {c.provisional && (
                        <small>
                          {t(
                            "Provisional · awaiting publication",
                            "সম্ভাব্য · প্রকাশের অপেক্ষায়",
                          )}
                        </small>
                      )}
                    </div>
                    <span>
                      {c.credits} {credits}
                    </span>
                    <b>
                      {c.grade} · {c.gradePoint.toFixed(2)}
                    </b>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </Panel>
      {remaining.isPositive() && !remaining.isZero() && (
        <Panel
          title={t("Plan remaining semesters", "বাকি সেমিস্টারের পরিকল্পনা")}
        >
          <div className="flex">
            {record.plannedSemesters.map((name, i) => (
              <span key={i} className="badge">
                {name}
              </span>
            ))}
          </div>
          <Field
            decimal
            label={t("Target CGPA", "লক্ষ্য সিজিপিএ")}
            value={target}
            set={setTarget}
          />
          {target && (
            <p role="status">
              {estimate
                ? estimate.minimum !== null
                  ? t("Required average GPA", "প্রয়োজনীয় গড় জিপিএ") +
                    " · " +
                    estimate.minimum
                  : t("Maximum possible CGPA", "সর্বোচ্চ সম্ভাব্য সিজিপিএ") +
                    " · " +
                    estimate.maximum
                : t(
                    "Enter a CGPA from 0 to 4.",
                    "০ থেকে ৪ এর মধ্যে সিজিপিএ লিখুন।",
                  )}
            </p>
          )}
          <Note>
            {t(
              "This estimate uses all remaining credits. It clears when you lock the record.",
              "বাকি সব ক্রেডিট ধরে আনুমানিক হিসাব। লক করলে এই হিসাব মুছে যাবে।",
            )}
          </Note>
        </Panel>
      )}
      <button className="outline" onClick={lock}>
        <LockKeyhole />
        {t("Lock and return to profile", "লক করে পরিচিতিতে ফিরুন")}
      </button>
    </div>
  );
}
