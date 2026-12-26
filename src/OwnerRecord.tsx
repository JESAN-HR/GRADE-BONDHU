import { batchTerm, semesters } from "./batchCatalog";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { z } from "zod";
import { course, term, ugc } from "./model";
import {
  semester,
  history,
  evaluate,
  goal,
  validLinks,
  weighted,
  combine,
  validScale,
} from "./engine";
import { Panel, Field, Select, Note, useApp } from "./ui";
import { Rows, RulePicker, clean, usable } from "./Courses";
import { SemesterGraph, gradeSeries } from "./SemesterGraph";
import "./owner-record.css";

const label = z.string().min(1).max(240);
const grade = z.number().min(0).max(4);
const schema = z.strictObject({
  degreeCredits: z.number().positive(),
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
  const total = history(terms, ugc)!;
  return { record, terms, total, graph: gradeSeries(terms, ugc) };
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
  const { record, terms, total, graph } = data;
  const start = () => {
    const name = record.plannedSemesters[0] ?? "";
    const template = semesters.find((x) => x.name === name);
    return template ? batchTerm(template, ugc) : { ...term(ugc, 1), name };
  };
  const [draft, edit] = useState(start);
  const [mode, choose] = useState("courses");
  const [gpa, setGpa] = useState(""),
    [gpaCredits, setCredits] = useState("");
  const next = clean(draft);
  const all = [...terms, next];
  const manual = mode === "summary";
  const linked = validLinks(all);
  const current = manual
    ? weighted([{ gpa, gpaCredits }], ugc)
    : usable(next) && linked && validScale(next.policy)
      ? semester(next)
      : null;
  const projected = current
    ? manual
      ? combine(total, current)
      : history(all, next.policy)
    : null;
  const preview =
    projected && current
      ? [
          ...graph,
          {
            label:
              (draft.name || t("New semester", "নতুন সেমিস্টার")) +
              " · " +
              t("Estimate", "অনুমান"),
            sgpa: current.gpa,
            cgpa: projected.gpa,
          },
        ]
      : graph;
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
        <div className="owner-overview">
          <div>
            <span>CGPA</span>
            <strong>{total.gpa?.toFixed(2) ?? "—"}</strong>
          </div>
          <div>
            <span>{t("Earned credits", "অর্জিত ক্রেডিট")}</span>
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
              " completed semesters loaded. Enter only the new semester below. Estimates clear when you leave or switch tabs.",
            terms.length +
              "টি সেমিস্টারের ফল লোড হয়েছে। শুধু নতুন সেমিস্টারের তথ্য দিন। পাতা বা ট্যাব বদলালে আনুমানিক হিসাব মুছে যাবে।",
          )}
        </Note>
      </Panel>
      <Panel
        className="owner-calc"
        title={t("Calculate next semester", "নতুন সেমিস্টারের হিসাব")}
      >
        <div className="grid2">
          <Field
            label={t("Semester name", "সেমিস্টারের নাম")}
            value={draft.name}
            set={(name) => edit({ ...draft, name })}
          />
          <Select
            label={t("Calculate using", "হিসাবের পদ্ধতি")}
            value={mode}
            set={choose}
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
              set={setGpa}
            />
            <Field
              decimal
              label={t("New GPA credits", "নতুন জিপিএ ক্রেডিট")}
              value={gpaCredits}
              set={setCredits}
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
            edit(start());
            setGpa("");
            setCredits("");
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
                  SGPA {totals.gpa?.toFixed(2)} · {totals.c.toString()}{" "}
                  {credits}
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
