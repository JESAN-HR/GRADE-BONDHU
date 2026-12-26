import { useState } from "react";
import { history, evaluate, validLinks, num, norm } from "./engine";
import { term, course, uid, now, type Scenario, type Policy } from "./model";
import { Rows, usable, RulePicker } from "./Courses";
import {
  Panel,
  Field,
  Select,
  Note,
  Metrics,
  useApp,
  ruleName,
  result,
  Breakdown,
} from "./ui";
import { Start } from "./Records";
const capOK = (p: Policy) => !!num(p.cap, norm(p.max));
export function Retake() {
  const { s, change, t, go } = useApp(),
    [p, set] = useState(s.policy),
    [id, choose] = useState(""),
    [grade, select] = useState("");
  const rows = s.terms.flatMap((x) => x.rows.map((c, i) => ({ c, x, i }))),
    row = rows.find((r) => r.c.id === id),
    old = history(s.terms, s.policy, s.balance);
  if (!rows.length)
    return (
      <Panel>
        <p>
          {t(
            "Record the original attempt first. Remove it from any opening balance.",
            "আগের হিসাব থেকে বাদ দিয়ে মূল কোর্সটি আগে সংরক্ষণ করুন।",
          )}
        </p>
        <Start />
      </Panel>
    );
  const x = {
    ...term(p),
    name: t("Retake", "পুনরায়"),
    rows: row
      ? [
          course({
            repeat: id,
            letter: grade,
            credits: row.c.credits,
            name: row.c.name,
          }),
        ]
      : [],
  };
  const r =
    row && grade && capOK(p) && usable(x)
      ? history([...s.terms, x], p, s.balance)
      : null;
  return (
    <Panel title={t("Retake simulator", "মানোন্নয়নের সম্ভাব্য ফল")}>
      <Select
        label={t("Recorded attempt", "সংরক্ষিত প্রচেষ্টা")}
        value={id}
        set={choose}
        options={[
          ["", t("Select", "বাছুন")],
          ...rows.map(
            ({ c, x, i }) =>
              [
                c.id,
                x.name +
                  " · " +
                  (c.name || "#" + (i + 1)) +
                  " · " +
                  evaluate(c, x.policy).grade,
              ] as [string, string],
          ),
        ]}
      />
      <Select
        label={t("New grade", "নতুন গ্রেড")}
        options={[["", t("Select", "বাছুন")], ...p.bands.map((b) => b.label)]}
        value={grade}
        set={select}
      />
      <RulePicker p={p} set={set} />
      <Note>
        {t(
          "The chosen assumption applies to the full projection. No changes are recorded.",
          "নির্বাচিত নিয়ম পুরো অনুমানে প্রযোজ্য। রেকর্ড বদলাবে না।",
        )}
      </Note>
      {r && old ? (
        <>
          <p>
            {ruleName(p.rule, t)} · {result(old, s.policy, t)} →{" "}
            {result(r, p, t)} · Δ{" "}
            {old.gpa && r.gpa ? r.gpa.sub(old.gpa).toFixed(p.precision) : "—"}
          </p>
          <p>
            {t("GPA credits", "গণনায় ক্রেডিট")} {old.c.toString()} →{" "}
            {r.c.toString()} · {t("Earned", "অর্জিত")} {old.e.toString()} →{" "}
            {r.e.toString()}
          </p>
          <Metrics r={r} p={p} title={t("Projection", "সম্ভাব্য ফল")} />
          <Breakdown terms={[...s.terms, x]} p={p} balance={s.balance} />
          {p.rule === s.policy.rule && p.cap === s.policy.cap && (
            <button
              className="outline"
              onClick={() => {
                if (
                  confirm(
                    t(
                      "Add this attempt to your draft for review?",
                      "পর্যালোচনার জন্য খসড়ায় যোগ করবেন?",
                    ),
                  )
                ) {
                  change({
                    draft: {
                      ...s.draft,
                      rows: [...s.draft.rows, ...x.rows],
                      updated: now(),
                    },
                  });
                  go("/semester-gpa");
                }
              }}
            >
              {t("Add to draft", "খসড়ায় যোগ")}
            </button>
          )}
        </>
      ) : (
        row &&
        grade && (
          <Note error>
            {t("Check credits and cap.", "ক্রেডিট ও সীমা দেখুন।")}
          </Note>
        )
      )}
    </Panel>
  );
}
export function WhatIf() {
  const { s, t, change } = useApp();
  const make = (): Scenario => ({
    id: uid(),
    name: "",
    updated: now(),
    policy: s.policy,
    base: s.terms,
    balance: s.balance,
    future: [term(s.policy)],
  });
  const [a, edit] = useState(make),
    [msg, say] = useState("");
  const set = (delta: Partial<Scenario>) => {
    edit({ ...a, ...delta });
    say("");
  };
  const p = a.policy,
    list = [...a.base, ...a.future],
    old = history(a.base, p, a.balance);
  const valid = capOK(p) && validLinks(list) && a.future.every(usable);
  const r = valid ? history(list, p, a.balance) : null;
  const best = valid
    ? history(
        [
          ...a.base,
          ...a.future.map((x) => ({
            ...x,
            rows: x.rows.map((c) => ({
              ...c,
              mode: "point" as const,
              point: p.max,
            })),
          })),
        ],
        p,
        a.balance,
      )
    : null;
  return (
    <div className="stack">
      <Panel title={t("What-if sandbox", "সম্ভাব্য ফলের অনুশীলন")}>
        <Note>
          {t(
            "Isolated snapshot. Only named scenarios persist. Best assumes maximum points in every future course.",
            "আলাদা অনুলিপি। শুধু নাম দিয়ে সংরক্ষিত পরিকল্পনা থাকবে। সেরা ফলে ভবিষ্যতের সব কোর্সে পূর্ণ পয়েন্ট ধরা হয়।",
          )}
        </Note>
        <div className="flex">
          <button
            className="outline"
            onClick={() => {
              edit(make());
              say("");
            }}
          >
            {t("New snapshot", "নতুন অনুলিপি")}
          </button>
          {s.scenarios.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                edit(v);
                say("");
              }}
            >
              {v.name}
            </button>
          ))}
        </div>
        <Field
          label={t("Scenario name", "পরিকল্পনার নাম")}
          value={a.name}
          set={(name) => set({ name })}
        />
        <RulePicker p={p} set={(policy) => set({ policy })} />
      </Panel>
      {a.future.map((x, i) => (
        <Panel
          key={x.id}
          title={t("Future semester ", "ভবিষ্যৎ সেমিস্টার ") + (i + 1)}
          action={
            a.future.length > 1 && (
              <button
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Remove projected semester?",
                        "সম্ভাব্য সেমিস্টার বাদ দেবেন?",
                      ),
                    )
                  )
                    set({ future: a.future.filter((k) => k !== x) });
                }}
              >
                {t("Remove", "বাদ দিন")}
              </button>
            )
          }
        >
          <Rows
            x={x}
            prior={[...a.base, ...a.future.slice(0, i)]}
            set={(v) => set({ future: a.future.map((k) => (k === x ? v : k)) })}
          />
        </Panel>
      ))}
      <Panel title={t("Projection", "সম্ভাব্য ফল")}>
        <button
          className="outline"
          onClick={() => set({ future: [...a.future, term(p)] })}
        >
          + {t("Future semester", "ভবিষ্যৎ সেমিস্টার")}
        </button>
        {r ? (
          <>
            <p>
              {t("Baseline", "আগের ফল")} {result(old, p, t)} → {result(r, p, t)}{" "}
              · Δ{" "}
              {old?.gpa && r.gpa
                ? r.gpa.sub(old.gpa).toFixed(p.precision)
                : "—"}
            </p>
            <p>
              {t("Best", "সেরা")} {result(best, p, t)} · Δ{" "}
              {old?.gpa && best?.gpa
                ? best.gpa.sub(old.gpa).toFixed(p.precision)
                : "—"}
            </p>
            <Breakdown terms={list} p={p} balance={a.balance} />
            <button
              className="primary"
              onClick={() => {
                if (
                  !a.name.trim() ||
                  (s.scenarios.length >= 50 &&
                    !s.scenarios.some((v) => v.id === a.id))
                ) {
                  say(
                    t(
                      "Check name and 50-scenario limit.",
                      "নাম ও ৫০ পরিকল্পনার সীমা দেখুন।",
                    ),
                  );
                  return;
                }
                change({
                  scenarios: [
                    ...s.scenarios.filter((v) => v.id !== a.id),
                    { ...a, updated: now() },
                  ],
                });
                say(t("Added to scenarios", "পরিকল্পনায় যোগ হয়েছে"));
              }}
            >
              {t("Save scenario", "পরিকল্পনা সংরক্ষণ")}
            </button>
          </>
        ) : (
          <Note>
            {t(
              "Complete every course and check repeat links.",
              "সব কোর্স ও পুনরাবৃত্তির সংযোগ পূরণ করুন।",
            )}
          </Note>
        )}
        {s.scenarios.some((v) => v.id === a.id) && (
          <button
            onClick={() => {
              if (confirm(t("Delete this scenario?", "পরিকল্পনা মুছবেন?"))) {
                change({ scenarios: s.scenarios.filter((v) => v.id !== a.id) });
                edit(make());
                say("");
              }
            }}
          >
            {t("Delete scenario", "পরিকল্পনা মুছুন")}
          </button>
        )}
        <p role="status">{msg}</p>
      </Panel>
    </div>
  );
}
