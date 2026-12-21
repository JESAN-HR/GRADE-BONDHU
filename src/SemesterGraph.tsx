import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import {
  history,
  semester,
  sums,
  weighted,
  combine,
  norm,
  type Total,
} from "./engine";
import { zero, type Balance, type Term, type Policy } from "./model";
import { useApp, type T } from "./ui";
import "./semester-graph.css";

type Datum = { label: string; sgpa: Total["gpa"]; cgpa: Total["gpa"] };
export function gradeSeries(
  terms: Term[],
  policy: Policy,
  balance: Balance = zero,
): Datum[] {
  return terms.map((x, i) => ({
    label: [x.name, x.session].filter(Boolean).join(" · ") || "#" + (i + 1),
    sgpa: semester(x).gpa,
    cgpa: history(terms.slice(0, i + 1), policy, balance)?.gpa ?? null,
  }));
}
export function manualSeries(
  rows: { gpa: string; gpaCredits: string }[],
  policy: Policy,
  prior: Pick<Total, "q" | "c">,
  t: T,
): Datum[] {
  let running = sums(prior.q, prior.c);
  return rows.map((row, i) => {
    const value = weighted([row], policy);
    if (value) running = combine(running, value);
    return {
      label: t("Semester", "সেমিস্টার") + " " + (i + 1),
      sgpa: value?.gpa ?? null,
      cgpa: value ? running.gpa : null,
    };
  });
}

export function SemesterGraph({
  data,
  policy,
}: {
  data: Datum[];
  policy: Policy;
}) {
  const { t } = useApp();
  const [series, show] = useState<"both" | "sgpa" | "cgpa">("both");
  const title = t("Semester results", "সেমিস্টারের ফলাফল");
  if (!data.length) return null;
  return (
    <section className="term-graph" aria-label={title}>
      <div className="term-toolbar">
        <h2>
          <ChartNoAxesCombined aria-hidden="true" />
          {title}
        </h2>
        <div role="group" aria-label={t("Graph series", "গ্রাফে দেখান")}>
          {(["both", "sgpa", "cgpa"] as const).map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={series === k}
              onClick={() => show(k)}
            >
              {k === "both" ? t("Both", "উভয়") : k.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="term-key">
        {series !== "cgpa" && (
          <span>
            <i className="sgpa" />
            {t("Semester GPA", "সেমিস্টার জিপিএ")}
          </span>
        )}
        {series !== "sgpa" && (
          <span>
            <i className="cgpa" />
            {t("Cumulative GPA", "সামগ্রিক জিপিএ")}
          </span>
        )}
        <span>
          {t("Scale", "স্কেল")} · 0 – {policy.max}
        </span>
      </div>
      <ol>
        {data.map((d, i) => (
          <li key={i}>
            <strong>{d.label}</strong>
            <div className="term-pair">
              {(["sgpa", "cgpa"] as const).map((k) => {
                const value = d[k];
                if (series !== "both" && series !== k) return null;
                return (
                  <div key={k} className="term-value">
                    <span className="term-track" aria-hidden="true">
                      <i
                        className={k}
                        style={{
                          width:
                            (value
                              ?.div(norm(policy.max))
                              .times(100)
                              .toNumber() ?? 0) + "%",
                        }}
                      />
                    </span>
                    <span className="term-reading">
                      <span>{k.toUpperCase()} </span>
                      {value?.toFixed(policy.precision) ?? "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
