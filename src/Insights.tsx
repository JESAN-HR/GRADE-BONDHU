import { gradeSeries, SemesterGraph } from "./SemesterGraph";
import { useState } from "react";
import D from "decimal.js";
import { history, evaluate, semester } from "./engine";
import { Panel, Note, useApp, result, ruleName, Select, brand } from "./ui";
import { Start } from "./Records";
import { Device, download } from "./platform";
import { native } from "./storage";
import { course, term } from "./model";
export function Progress() {
  const { s, t, go } = useApp(),
    p = s.policy;
  if (!s.terms.length)
    return (
      <Panel>
        <p>
          {t(
            "Save a semester to track trends.",
            "অগ্রগতি দেখতে একটি সেমিস্টার সংরক্ষণ করুন।",
          )}
        </p>
        <Start />
      </Panel>
    );
  const data = s.terms.map((x, i) => ({
    x,
    a: semester(x),
    b: history(s.terms.slice(0, i + 1), p, s.balance),
  }));
  const best = data
    .filter((d) => d.a.gpa)
    .sort((x, y) => y.a.gpa!.cmp(x.a.gpa!))[0];
  const counts = new Map<string, number>(),
    current = history(s.terms, p, s.balance);
  const effects = s.terms
    .flatMap((x) =>
      x.rows.map((c, i) => {
        const grade = evaluate(c, x.policy).grade ?? "—";
        counts.set(grade, (counts.get(grade) ?? 0) + 1);
        const future = {
          ...term(p),
          rows: [
            course({
              credits: c.credits,
              repeat: c.id,
              mode: "point",
              point: p.max,
            }),
          ],
        };
        const g = history([...s.terms, future], p, s.balance)?.gpa;
        return {
          id: c.id,
          name: x.name + " · " + (c.name || "#" + (i + 1)),
          delta:
            g && current?.gpa && current.included.has(c.id)
              ? g.sub(current.gpa)
              : new D(0),
        };
      }),
    )
    .filter((a) => a.delta.gt(0))
    .sort((a, b) => b.delta.cmp(a.delta))
    .slice(0, 5);
  return (
    <div className="stack">
      <Panel title={t("GPA & CGPA trends", "জিপিএ ও সিজিপিএর ধারা")}>
        {best && (
          <p>
            {t("Best semester", "সেরা সেমিস্টার")} · {best.x.name} ·{" "}
            {result(best.a, best.x.policy, t)}
          </p>
        )}
        <SemesterGraph data={gradeSeries(s.terms, p, s.balance)} policy={p} />
        <table>
          <thead>
            <tr>
              <th>{t("Semester", "সেমিস্টার")}</th>
              <th>SGPA</th>
              <th>CGPA</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.x.id}>
                <td>{d.x.name}</td>
                <td>{result(d.a, d.x.policy, t)}</td>
                <td>{result(d.b, p, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <Panel title={t("Grade distribution", "গ্রেড বণ্টন")}>
        <div className="flex">
          {[...counts.entries()].map(([g, n]) => (
            <span key={g} className="badge">
              {g} × {n}
            </span>
          ))}
        </div>
      </Panel>
      <Panel title={t("Improvement opportunities", "মানোন্নয়নের সুযোগ")}>
        <Note>
          {t(
            "Ranked by projected CGPA gain for a full-point retake of a counted course. Confirm eligibility first.",
            "গণনায় থাকা কোর্সে পুনরায় পূর্ণ পয়েন্ট পেলে সম্ভাব্য বৃদ্ধির ক্রম। আগে যোগ্যতা নিশ্চিত করুন।",
          )}{" "}
          · {ruleName(p.rule, t)}
        </Note>
        {effects.map((d) => (
          <p key={d.id}>
            {d.name} · +{d.delta.toFixed(3)}
          </p>
        ))}
        <button className="outline" onClick={() => go("/retake")}>
          {t("Simulate retake", "মানোন্নয়ন হিসাব")}
        </button>
      </Panel>
    </div>
  );
}
export function csvCell(v: string) {
  return (
    '"' +
    (/^[\s\p{Cc}\p{Cf}]*[=+@-]/u.test(v) || /^[\t\r\n]/.test(v) ? "'" : "") +
    v.replaceAll('"', '""') +
    '"'
  );
}
export function Report() {
  const { s, t } = useApp(),
    [id, set] = useState(""),
    a = s.scenarios.find((x) => x.id === id),
    terms = a ? [...a.base, ...a.future] : s.terms,
    p = a?.policy ?? s.policy,
    b = a?.balance ?? s.balance;
  const title =
    brand +
    " · " +
    t("Unofficial academic summary", "অনানুষ্ঠানিক শিক্ষার সারাংশ") +
    " · " +
    (a
      ? t("Projection", "সম্ভাব্য ফল") + " " + a.name
      : t("Recorded", "সংরক্ষিত"));
  const assumptions =
    p.name +
    " · " +
    ruleName(p.rule, t) +
    " · " +
    t("Half up", "অর্ধেকে উপরে") +
    " " +
    p.precision +
    " · " +
    t("Opening credits", "আগের ক্রেডিট") +
    " " +
    b.credits +
    " · " +
    (b.quality || b.gpa || "0") +
    (b.quality ? " QP" : " GPA");
  const columns = [
    t("Course", "কোর্স"),
    t("Credits", "ক্রেডিট"),
    t("Grade", "গ্রেড"),
    t("Points", "পয়েন্ট"),
  ];
  const sections = terms.map((x, i) => ({
    title:
      x.name +
      " · " +
      x.session +
      " · " +
      x.policy.name +
      " · " +
      (x.policy.countF ? t("F counted", "F গণ্য") : t("F excluded", "F বাদ")) +
      " · GPA " +
      result(semester(x), x.policy, t) +
      " · CGPA " +
      result(history(terms.slice(0, i + 1), p, b), p, t),
    rows: x.rows.map((c, j) => {
      const q = evaluate(c, x.policy);
      return [
        (c.name || "#" + (j + 1)) + (c.repeat ? " ↻" : ""),
        c.credits,
        q.grade ?? "",
        q.state === "ok" && q.count
          ? q.points.toString()
          : t("Excluded", "বাদ"),
      ];
    }),
  }));
  const output = async (csv: boolean) => {
    if (
      !confirm(
        t(
          "This report shows private results. Continue?",
          "এতে ব্যক্তিগত ফল থাকবে। চালিয়ে যাবেন?",
        ),
      )
    )
      return;
    try {
      if (csv)
        await download(
          "Grade Bondhu.csv",
          "text/csv",
          "\ufeff" +
            [
              [title],
              [assumptions],
              ...sections.flatMap((v) => [[v.title], columns, ...v.rows]),
            ]
              .map((row) => row.map(csvCell).join(","))
              .join("\r\n"),
        );
      else {
        await document.fonts.ready;
        if (native) await Device.print();
        else window.print();
      }
    } catch {
      alert(t("Export cancelled or unavailable.", "রপ্তানি বাতিল বা অনুপলব্ধ।"));
    }
  };
  return (
    <div className="stack">
      <div className="flex noprint">
        <Select
          label={t("Report source", "প্রতিবেদনের উৎস")}
          value={id}
          set={set}
          options={[
            ["", t("Recorded", "সংরক্ষিত")],
            ...s.scenarios.map((a) => [a.id, a.name] as [string, string]),
          ]}
        />
        <button className="primary" onClick={() => output(false)}>
          {t("Print / Save PDF", "প্রিন্ট / পিডিএফ")}
        </button>
        <button className="outline" onClick={() => output(true)}>
          CSV
        </button>
      </div>
      <Panel title={title}>
        <Note>{assumptions}</Note>
        {sections.map((v, i) => (
          <div key={i}>
            <h3>{v.title}</h3>
            <table>
              <thead>
                <tr>
                  {columns.map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {v.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, k) => (
                      <td key={k}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Panel>
    </div>
  );
}
