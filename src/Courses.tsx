import { native } from "./storage";
import { GradeButton, DraftSummary } from "./AndroidUI";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { CalculationFile } from "./CalculationFile";
import {
  BookOpen,
  Copy,
  Plus,
  Trash2,
  Undo2,
  GraduationCap,
  Save,
  ChevronRight,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import {
  course,
  now,
  term,
  statuses,
  rules,
  type Course,
  type Term,
  type Policy,
} from "./model";
import { semester, evaluate, history, validLinks } from "./engine";
import {
  useApp,
  Panel,
  Select,
  Field,
  Note,
  Breakdown,
  Metrics,
  ruleName,
  result,
} from "./ui";
export function usable(x: Term) {
  return (
    x.rows.length > 0 &&
    x.rows.every((c) => evaluate(c, x.policy).state === "ok")
  );
}
export function clean(x: Term) {
  return {
    ...x,
    rows: x.rows.filter(
      (r) =>
        evaluate(r, x.policy).state !== "pending" ||
        r.name ||
        r.repeat ||
        r.credits !== "3" ||
        r.mode !== "letter" ||
        r.point ||
        r.marks,
    ),
  };
}
export function RulePicker({
  p,
  set,
}: {
  p: Policy;
  set: (p: Policy) => void;
}) {
  const { t } = useApp();
  return (
    <>
      <Select
        label={t("Repeat assumption", "পুনরায় নেওয়ার নিয়ম")}
        options={rules.map((r) => [r, ruleName(r, t)])}
        value={p.rule}
        set={(v) => set({ ...p, rule: v as Policy["rule"] })}
      />
      {p.rule === "capped" && (
        <Field
          decimal
          label={t("Replacement cap", "সর্বোচ্চ পয়েন্ট")}
          value={p.cap}
          set={(cap) => set({ ...p, cap })}
        />
      )}
    </>
  );
}
export function Rows({
  x,
  set,
  prior = [],
  editing = false,
}: {
  x: Term;
  set: (v: Term) => void;
  prior?: Term[];
  editing?: boolean;
}) {
  const { t } = useApp(),
    { rows, policy: p } = x,
    [undo, remember] = useState<Course[]>(),
    [expanded, expand] = useState<string>();
  const replace = (next: Course[]) => {
    remember(rows);
    set({ ...x, rows: next });
  };
  const earlier = prior.flatMap((k) =>
    k.rows.map(
      (r, i) =>
        [r.id, k.name + " · " + (r.name || "#" + (i + 1))] as [string, string],
    ),
  );
  const swap = (i: number, j: number) => {
    const a = [...rows];
    [a[i], a[j]] = [a[j], a[i]];
    replace(a);
  };
  return (
    <div className="rows">
      {rows.map((r, i) => {
        const update = (delta: Partial<Course>) =>
          set({
            ...x,
            rows: rows.map((a) => (a === r ? { ...a, ...delta } : a)),
          });
        const a = evaluate(r, p),
          key = r.name.trim().toLowerCase();
        const dup =
          key &&
          [...prior.flatMap((k) => k.rows), ...rows.slice(0, i)].some(
            (c) => c.name.trim().toLowerCase() === key,
          );
        return (
          <fieldset key={r.id} className="course">
            <legend className="sr">
              {t("Course", "কোর্স")} {i + 1}
            </legend>
            {native && (
              <div className="course-line">
                <button
                  className="edit-row"
                  aria-expanded={expanded === r.id}
                  onClick={() => expand(expanded === r.id ? undefined : r.id)}
                >
                  <Pencil />
                  <span>
                    <b>{r.name || t("Course ", "কোর্স ") + (i + 1)}</b>
                    <small>
                      {r.credits} {t("credits", "ক্রেডিট")}
                      {r.repeat ? " ↻" : ""}
                    </small>
                  </span>
                </button>
                {r.mode === "letter" ? (
                  <GradeButton
                    title={r.name || t("Course ", "কোর্স ") + (i + 1)}
                    credits={r.credits}
                    value={r.letter}
                    apply={(letter) => update({ letter })}
                    policy={p}
                  />
                ) : (
                  <button className="grade-pill" onClick={() => expand(r.id)}>
                    {a.grade || t("Edit", "সম্পাদনা")}
                  </button>
                )}
              </div>
            )}
            {(!native || expanded === r.id) && (
              <>
                <div className="rowgrid">
                  <span className="index">{i + 1}</span>
                  <Field
                    label={t("Course name or code", "কোর্সের নাম বা কোড")}
                    value={r.name}
                    placeholder={t("Optional", "ঐচ্ছিক")}
                    set={(name) => update({ name })}
                  />
                  <label>
                    <span>{t("Credits", "ক্রেডিট")}</span>
                    <input
                      value={r.credits}
                      maxLength={32}
                      inputMode="decimal"
                      onChange={(e) => update({ credits: e.target.value })}
                    />
                  </label>
                  <Select
                    label={t("Entry", "ধরন")}
                    value={r.mode}
                    set={(v) => update({ mode: v as Course["mode"] })}
                    options={[
                      ["letter", t("Grade", "গ্রেড")],
                      ["marks", t("Marks", "নম্বর")],
                      ["point", t("Point", "পয়েন্ট")],
                      ["status", t("Status", "অবস্থা")],
                    ]}
                  />
                  {r.mode === "letter" ? (
                    native ? null : (
                      <Select
                        label={t("Grade", "গ্রেড")}
                        value={r.letter}
                        options={[
                          ["", t("Select", "বাছুন")],
                          ...p.bands.map((b) => b.label),
                        ]}
                        set={(letter) => update({ letter })}
                      />
                    )
                  ) : r.mode === "status" ? (
                    <Select
                      label={t("Status", "অবস্থা")}
                      options={statuses}
                      value={r.status}
                      set={(status) =>
                        update({ status: status as Course["status"] })
                      }
                    />
                  ) : r.mode === "marks" ? (
                    <Field
                      decimal
                      label={t("Marks", "নম্বর")}
                      value={r.marks}
                      set={(marks) => update({ marks })}
                    />
                  ) : (
                    <Field
                      decimal
                      label={t("Points", "পয়েন্ট")}
                      value={r.point}
                      set={(point) => update({ point })}
                    />
                  )}
                  <div className="tools">
                    {editing && i > 0 && (
                      <button
                        title={t("Move up", "উপরে")}
                        onClick={() => swap(i, i - 1)}
                      >
                        <ArrowUp />
                      </button>
                    )}
                    {editing && i < rows.length - 1 && (
                      <button
                        title={t("Move down", "নিচে")}
                        onClick={() => swap(i, i + 1)}
                      >
                        <ArrowDown />
                      </button>
                    )}
                    {rows.length < 120 && (
                      <button
                        title={t("Duplicate course", "কপি করুন")}
                        onClick={() =>
                          replace([
                            ...rows.slice(0, i + 1),
                            course({
                              ...r,
                              id: crypto.randomUUID(),
                              repeat: "",
                            }),
                            ...rows.slice(i + 1),
                          ])
                        }
                      >
                        <Copy />
                      </button>
                    )}
                    <button
                      title={t("Remove course", "কোর্স বাদ দিন")}
                      onClick={() => {
                        if (
                          confirm(
                            t("Remove this course?", "এই কোর্সটি বাদ দেবেন?"),
                          )
                        )
                          replace(rows.filter((c) => c !== r));
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
                <div className="flex extras">
                  {r.mode === "marks" && (
                    <Field
                      decimal
                      label={t("Out of", "পূর্ণমান")}
                      value={r.out}
                      set={(out) => update({ out })}
                    />
                  )}
                  {r.mode === "status" && p.special[r.status].count && (
                    <Field
                      decimal
                      label={t("Points", "পয়েন্ট")}
                      value={r.point}
                      set={(point) => update({ point })}
                    />
                  )}
                  {a.state === "ok" && r.mode !== "letter" && (
                    <b>
                      {a.grade} ·{" "}
                      {a.count ? a.points.toString() : t("Excluded", "বাদ")}
                    </b>
                  )}
                  {(r.repeat || earlier.length > 0) && (
                    <Select
                      label={t("Retake of", "পুনরায় নেওয়া")}
                      value={r.repeat}
                      set={(repeat) => update({ repeat })}
                      options={[["", t("New course", "নতুন কোর্স")], ...earlier]}
                    />
                  )}
                </div>
                {native && (
                  <button
                    className="outline wide"
                    onClick={() => expand(undefined)}
                  >
                    {t("Done", "সম্পন্ন")}
                  </button>
                )}
              </>
            )}
            {dup && !r.repeat && (
              <Note>
                {t(
                  "Similar course found. Link a repeat explicitly if applicable.",
                  "একই নামের কোর্স আছে। প্রযোজ্য হলে পুনরায় নেওয়া হিসেবে যুক্ত করুন।",
                )}
              </Note>
            )}
            {a.state === "invalid" && (
              <Note error>
                {t(
                  "Check credit, grade, points and mark range. Use a letter for ambiguous points.",
                  "ক্রেডিট, গ্রেড, পয়েন্ট ও নম্বরের সীমা দেখুন। দ্ব্যর্থক পয়েন্টে গ্রেড বাছুন।",
                )}
              </Note>
            )}
          </fieldset>
        );
      })}
      <div className="flex actions">
        {rows.length < 120 && (
          <button
            className="outline"
            onClick={() => replace([...rows, course()])}
          >
            <Plus />
            {t("Add course", "কোর্স যোগ করুন")}
          </button>
        )}
        {undo && (
          <button
            onClick={() => {
              set({ ...x, rows: undo });
              remember(undefined);
            }}
          >
            <Undo2 />
            {t("Undo row change", "সারি ফেরান")}
          </button>
        )}
      </div>
      {!!rows.length && (
        <div className="chips flex">
          <small>{t("Set all credits", "সব ক্রেডিট")}</small>
          {["0.75", "1", "1.5", "2", "2.5", "3", "4"].map((v) => (
            <button
              key={v}
              onClick={() => replace(rows.map((a) => ({ ...a, credits: v })))}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Semester() {
  const { s, change, t, go } = useApp(),
    x = s.draft,
    p = x.policy,
    r = semester(x),
    [warning, warn] = useState(false);
  const set = (v: Term) => {
    warn(false);
    change({ draft: { ...v, updated: now() } });
  };
  const graded = x.rows.filter((c) => {
    const e = evaluate(c, p);
    return e.state === "ok" && e.count;
  }).length;
  const save = () => {
    const next = clean({
      ...x,
      name: x.name.trim() || t("Semester ", "সেমিস্টার ") + (s.terms.length + 1),
      updated: now(),
    });
    if (
      !usable(next) ||
      !validLinks([...s.terms, next]) ||
      s.terms.length >= 160 ||
      !history([...s.terms, next], s.policy, s.balance)
    ) {
      warn(true);
      return;
    }
    if (
      next.rows.some((c) => c.repeat) &&
      !confirm(
        t("Confirm repeat assumption", "পুনরায় নেওয়ার নিয়ম নিশ্চিত করুন") +
          " · " +
          ruleName(s.policy.rule, t) +
          " · CGPA " +
          result(history([...s.terms, next], s.policy, s.balance), p, t),
      )
    )
      return;
    change({ terms: [...s.terms, next], draft: term(s.policy, 3) });
    go("/semesters");
  };
  return (
    <>
      <div className="intro">
        <div>
          <h1>{t("Semester GPA", "সেমিস্টার জিপিএ")}</h1>
          {!native && (
            <p>
              {t(
                "Enter your courses to calculate your GPA instantly.",
                "কোর্সের তথ্য দিলে সঙ্গে সঙ্গে জিপিএ দেখুন।",
              )}
            </p>
          )}
        </div>
        <button className="outline" onClick={() => go("/scales")}>
          <GraduationCap />
          {p.name}
          <ChevronRight />
        </button>
      </div>
      <div className="split">
        {native && <DraftSummary x={x} graded={graded} />}
        {!native && (
          <div className="mini">
            <b>GPA · {result(r, p, t)}</b>
            <a href="#result">{t("Details", "বিবরণ")} ↓</a>
          </div>
        )}
        <div className="stack">
          <Panel
            title={
              <>
                <BookOpen />
                {t("Courses", "কোর্স")}
              </>
            }
            action={<span className="badge">{t("Draft", "খসড়া")}</span>}
          >
            <div className={native ? "term-fields grid2" : "grid2"}>
              <Field
                label={t("Semester name", "সেমিস্টারের নাম")}
                placeholder={t("Semester ", "সেমিস্টার ") + (s.terms.length + 1)}
                value={x.name}
                set={(name) => set({ ...x, name })}
              />
              <Field
                label={t("Academic session", "শিক্ষাবর্ষ")}
                placeholder={t("e.g. 2025–26", "যেমন ২০২৫–২৬")}
                value={x.session}
                set={(session) => set({ ...x, session })}
              />
            </div>
            <Rows key={x.id} x={x} set={set} prior={s.terms} />
            <CalculationFile x={x} />
          </Panel>
        </div>
        <section className="panel live">
          <div className="body">
            <Metrics r={r} p={p} title={t("Semester GPA", "সেমিস্টার জিপিএ")}>
              <span className="graded">
                {graded} {t("of", "/")} {x.rows.length}{" "}
                {t("graded", "গ্রেড হয়েছে")}
              </span>
            </Metrics>
            <button id="result" className="primary wide" onClick={save}>
              <Save />
              {t("Save semester", "সেমিস্টার সংরক্ষণ")}
            </button>
            {warning && (
              <Note error>
                {t(
                  "Complete at least one course. Check unfinished rows, repeat links, scale and the 160-semester limit.",
                  "অন্তত একটি কোর্স পূরণ করুন। অসম্পূর্ণ সারি, পুনরাবৃত্তি, স্কেল ও ১৬০ সেমিস্টার সীমা দেখুন।",
                )}
              </Note>
            )}
            <Breakdown terms={[x]} p={p} original />
            <Note>
              {t("Unofficial estimate", "অনানুষ্ঠানিক হিসাব")} ·{" "}
              {p.countF
                ? t("F counts as zero.", "F শূন্য হিসেবে গণ্য।")
                : t("F is excluded.", "F বাদ।")}{" "}
              {p.special.W.count || p.special.I.count
                ? t("Custom status rules apply.", "নিজস্ব নিয়ম প্রযোজ্য।")
                : t("W and I are excluded.", "W ও I বাদ।")}
            </Note>
          </div>
        </section>
      </div>
    </>
  );
}
