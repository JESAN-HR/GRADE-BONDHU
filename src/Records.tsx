import { native } from "./storage";
import { SemesterBars } from "./AndroidUI";
import { useState } from "react";
import { CalculationFile } from "./CalculationFile";
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2 } from "lucide-react";
import { type Term, now } from "./model";
import { history, semester, validLinks, evaluate, num } from "./engine";
import {
  Panel,
  useApp,
  Field,
  Metrics,
  Breakdown,
  result,
  Note,
  Select,
} from "./ui";
import { Rows, usable } from "./Courses";
export function Start() {
  const { go, t } = useApp();
  return (
    <button className="primary" onClick={() => go("/semester-gpa")}>
      <Plus />
      {t("Calculate GPA", "জিপিএ হিসাব")}
    </button>
  );
}
import { SemesterGraph, gradeSeries } from "./SemesterGraph";
export function Dashboard() {
  const { s, t, go } = useApp(),
    last = s.terms.at(-1),
    r = history(s.terms, s.policy, s.balance),
    degree = num(s.prefs.degree);
  return (
    <div className="stack">
      <div className="intro">
        <div>
          <h1 lang="bn">গ্রেডের প্রতি মায়া ?</h1>
          {s.prefs.nickname && <p>{s.prefs.nickname}</p>}
        </div>
        <Start />
      </div>
      <div className="grid2">
        <Panel title={t("Recorded results", "সংরক্ষিত ফল")}>
          <Metrics r={r} p={s.policy} />
          {r && degree && (
            <p>
              {t("Remaining credits", "বাকি ক্রেডিট")} ·{" "}
              {degree.gt(r.e) ? degree.sub(r.e).toString() : "0"}
            </p>
          )}
        </Panel>
        <Panel
          title={t("My semesters", "আমার সেমিস্টার") + " · " + s.terms.length}
        >
          {last ? (
            <>
              <h3>{last.name}</h3>
              <Metrics r={semester(last)} title="GPA" p={last.policy} />
            </>
          ) : (
            <Note>
              {t(
                "Save your first semester to track your progress.",
                "অগ্রগতি দেখতে প্রথম সেমিস্টার সংরক্ষণ করুন।",
              )}
            </Note>
          )}
          <button className="outline" onClick={() => go("/semesters")}>
            {t("View semesters", "সেমিস্টার দেখুন")}
          </button>
        </Panel>
      </div>
      {last && (
        <Panel>
          <SemesterGraph
            data={gradeSeries(s.terms, s.policy, s.balance)}
            policy={s.policy}
          />
        </Panel>
      )}
      <button className="outline" onClick={() => go("/report")}>
        {t("Preview unofficial report", "অনানুষ্ঠানিক প্রতিবেদন দেখুন")}
      </button>
    </div>
  );
}
export function Courses() {
  const { s, t, go } = useApp(),
    [q, query] = useState(""),
    [id, select] = useState("");
  const filtered = s.terms
    .filter((x) => !id || id === x.id)
    .flatMap((x) =>
      x.rows.map((c, i) => ({ x, c, i, a: evaluate(c, x.policy) })),
    )
    .filter(({ c, a }) =>
      (c.name + " " + a.grade).toLowerCase().includes(q.toLowerCase()),
    );
  return (
    <Panel title={t("Course history", "কোর্সের ইতিহাস")}>
      <div className="grid2">
        <Field
          label={t("Name, code or grade", "নাম, কোড বা গ্রেড")}
          value={q}
          set={query}
        />
        <Select
          label={t("Semester", "সেমিস্টার")}
          value={id}
          set={select}
          options={[
            ["", t("All", "সব")],
            ...s.terms.map((x) => [x.id, x.name] as [string, string]),
          ]}
        />
      </div>
      {filtered.map(({ x, c, i, a }) => (
        <p className="line" key={c.id}>
          {x.name} · {c.name || "#" + (i + 1)} · {c.credits}{" "}
          {t("credits", "ক্রেডিট")} · {a.grade} {c.repeat ? "↻" : ""}
        </p>
      ))}
      {!filtered.length && (
        <Note>{t("No matching courses", "কোনো কোর্স নেই")}</Note>
      )}
      <button className="outline" onClick={() => go("/semesters")}>
        {t("Manage semesters", "সেমিস্টার সম্পাদনা")}
      </button>
    </Panel>
  );
}
export default function Records() {
  const { s, t, change, go } = useApp(),
    [editing, edit] = useState<Term>(),
    { terms, policy: p, balance } = s;
  const before = history(terms, p, balance);
  const apply = (list: Term[], deleting = false) => {
    const after = history(list, p, balance);
    if (!validLinks(list) || !after) {
      alert(
        t(
          "Check repeat order and grading scales.",
          "পুনরাবৃত্তির ক্রম ও স্কেল দেখুন।",
        ),
      );
      return;
    }
    if (
      confirm(
        (deleting
          ? t(
              "Delete this semester and scenarios containing it? Old backups may retain it.",
              "সেমিস্টার ও সংশ্লিষ্ট সম্ভাব্য ফল মুছবেন? পুরোনো ব্যাকআপে থাকতে পারে।",
            )
          : t(
              "Apply edits? Later results can change.",
              "পরিবর্তন করবেন? পরের ফল বদলাতে পারে।",
            )) +
          " CGPA " +
          result(before, p, t) +
          " → " +
          result(after, p, t),
      )
    ) {
      const ids = new Set(list.flatMap((x) => x.rows.map((c) => c.id)));
      const removed = terms.filter(
        (x) =>
          !list.some((l) => l.id === x.id) ||
          x.rows.some((c) => !ids.has(c.id)),
      );
      change({
        terms: list,
        draft: {
          ...s.draft,
          rows: s.draft.rows.map((c) =>
            c.repeat && !ids.has(c.repeat) ? { ...c, repeat: "" } : c,
          ),
        },
        scenarios: s.scenarios.filter(
          (a) => !a.base.some((x) => removed.some((r) => r.id === x.id)),
        ),
      });
      edit(undefined);
    }
  };
  const move = (i: number, j: number) => {
    const list = [...terms];
    [list[i], list[j]] = [list[j], list[i]];
    apply(list);
  };
  return (
    <div className="stack">
      <div className="intro">
        <div>
          <h1>{t("My semesters", "আমার সেমিস্টার")}</h1>
          <p>
            {t("Recorded CGPA", "সংরক্ষিত সিজিপিএ")} · {result(before, p, t)}
          </p>
        </div>
        <Start />
      </div>
      {native && terms.length > 0 && !editing && <SemesterBars />}
      {!terms.length && (
        <Panel>
          {t(
            "No saved semesters yet. Your draft stays in Semester GPA.",
            "কোনো সেমিস্টার নেই। খসড়া সেমিস্টার জিপিএতে আছে।",
          )}
        </Panel>
      )}
      {terms.map((x, i) =>
        editing?.id === x.id ? (
          <Panel
            key={x.id}
            className="semester-edit"
            title={t("Edit semester", "সম্পাদনা")}
          >
            <div className="grid2">
              <Field
                label={t("Name", "নাম")}
                value={editing.name}
                set={(name) => edit({ ...editing, name })}
              />
              <Field
                label={t("Session", "শিক্ষাবর্ষ")}
                value={editing.session}
                set={(session) => edit({ ...editing, session })}
              />
            </div>
            <Rows editing x={editing} set={edit} prior={terms.slice(0, i)} />
            <p>GPA · {result(semester(editing), editing.policy, t)}</p>
            <div className="flex">
              <button
                className="primary"
                onClick={() =>
                  usable(editing) && editing.name.trim()
                    ? apply(
                        terms.map((r) =>
                          r === x ? { ...editing, updated: now() } : r,
                        ),
                      )
                    : alert(
                        t(
                          "Finish the name and courses.",
                          "নাম ও কোর্স পূরণ করুন।",
                        ),
                      )
                }
              >
                {t("Save changes", "সংরক্ষণ")}
              </button>
              <button onClick={() => edit(undefined)}>
                {t("Cancel", "বাতিল")}
              </button>
            </div>
          </Panel>
        ) : (
          <Panel
            key={x.id}
            title={x.name}
            action={
              <div className="tools">
                {i > 0 && (
                  <button
                    title={t("Move up", "উপরে")}
                    onClick={() => move(i, i - 1)}
                  >
                    <ArrowUp />
                  </button>
                )}
                {i < terms.length - 1 && (
                  <button
                    title={t("Move down", "নিচে")}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown />
                  </button>
                )}
                <button title={t("Edit", "সম্পাদনা")} onClick={() => edit(x)}>
                  <Pencil />
                </button>
                <button
                  title={t("Delete semester", "সেমিস্টার মুছুন")}
                  onClick={() =>
                    apply(
                      terms.filter((y) => y !== x),
                      true,
                    )
                  }
                >
                  <Trash2 />
                </button>
              </div>
            }
          >
            <div className="flex">
              <span className="badge">
                GPA {result(semester(x), x.policy, t)}
              </span>
              <b>
                CGPA {result(history(terms.slice(0, i + 1), p, balance), p, t)}
              </b>
              {x.session} · {x.rows.length} {t("courses", "কোর্স")}
            </div>
            <Breakdown terms={[x]} p={x.policy} original />
            <CalculationFile x={x} saved />
          </Panel>
        ),
      )}
      {!!terms.length && (
        <button className="outline" onClick={() => go("/report")}>
          {t("Preview report & CSV", "প্রতিবেদন ও CSV দেখুন")}
        </button>
      )}
    </div>
  );
}
