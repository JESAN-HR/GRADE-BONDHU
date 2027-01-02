import { useState, useLayoutEffect, useRef, useMemo } from "react";
import {
  BookOpen,
  Target,
  Plus,
  Ellipsis,
  House,
  ChartNoAxesColumn,
  ChevronRight,
  ArrowUpRight,
  Calculator,
  School,
  Check,
  X,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  FileText,
  ChartColumn,
  SlidersHorizontal,
} from "lucide-react";
import { useApp } from "./ui";
import { history, semester, evaluate, norm, num } from "./engine";
import type { Policy, Term } from "./model";

export function Dock({ path, more }: { path: string; more: () => void }) {
  const { t, go } = useApp();
  const tabs = [
    ["/dashboard", t("Home", "হোম"), House],
    ["/semesters", t("Results", "ফলাফল"), ChartNoAxesColumn],
    ["/semester-gpa", t("Semester GPA", "সেমিস্টার জিপিএ"), Plus],
    ["/target", t("Plan", "পরিকল্পনা"), Target],
    ["", t("More", "আরও"), Ellipsis],
  ] as const;
  return (
    <div
      className="dock noprint"
      role="navigation"
      aria-label={t("Quick navigation", "দ্রুত নেভিগেশন")}
    >
      {tabs.map(([url, name, Icon], i) => {
        const selected =
          path === url ||
          (i === 1 && ["/progress", "/courses", "/report"].includes(path)) ||
          (i === 3 && ["/what-if", "/retake", "/final"].includes(path));
        return (
          <button
            key={name}
            aria-label={name}
            aria-current={selected ? "page" : undefined}
            className={i === 2 ? "dock-new" : i === 4 ? "menu" : ""}
            onClick={() => {
              if (
                url &&
                path !== url &&
                document.querySelector(".semester-edit") &&
                !confirm(
                  t(
                    "Discard unsaved semester edits?",
                    "সেমিস্টারের অসংরক্ষিত পরিবর্তন বাদ দেবেন?",
                  ),
                )
              )
                return;
              if (!url) more();
              else if (path === url)
                document.querySelector("main")?.scrollTo(0, 0);
              else go(url);
            }}
          >
            <Icon />
            {i !== 2 && <span>{name}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function SemesterBars() {
  const { s, t, go } = useApp();
  const [index, pick] = useState(s.terms.length - 1);
  const chart = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = chart.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [s.terms.length]);
  const data = useMemo(
    () => s.terms.map((semesterTerm) => semester(semesterTerm)),
    [s.terms],
  );
  const i = Math.min(index, s.terms.length - 1),
    term = s.terms[i];
  return (
    <section className="phone-card bars">
      <div className="between">
        <h2>{t("Semester GPA", "সেমিস্টার জিপিএ")}</h2>
        <button onClick={() => go("/progress")}>
          {t("View all", "সব দেখুন")}
          <ChevronRight />
        </button>
      </div>
      {term ? (
        <>
          <div className="bar-scroll" ref={chart}>
            {data.map((total, n) => {
              const p = s.terms[n].policy,
                value = total.gpa?.toFixed(p.precision) ?? "—";
              return (
                <button
                  key={s.terms[n].id}
                  aria-label={s.terms[n].name + " · " + value}
                  aria-pressed={n === i}
                  onClick={() => pick(n)}
                >
                  <strong>{value}</strong>
                  <i
                    style={{
                      height:
                        (total.gpa?.div(norm(p.max)).times(106).toNumber() ??
                          0) + "px",
                    }}
                  />
                  <span>S{n + 1}</span>
                </button>
              );
            })}
          </div>
          <div className="between bar-caption" aria-live="polite">
            <span>
              {term.name} · {data[i].c.toString()}{" "}
              {t("GPA credits", "জিপিএ ক্রেডিট")}
            </span>
            <b>{data[i].gpa?.toFixed(term.policy.precision) ?? "—"} GPA</b>
          </div>
        </>
      ) : (
        <div className="empty-chart">
          <ChartColumn />
          <h3>
            {t("Your first semester starts here", "প্রথম সেমিস্টার শুরু করুন")}
          </h3>
          <p>
            {t(
              "Save a semester to see your GPA graph.",
              "গ্রাফ দেখতে একটি সেমিস্টার সংরক্ষণ করুন।",
            )}
          </p>
          <button className="primary" onClick={() => go("/semester-gpa")}>
            <Plus />
            {t("Calculate GPA", "জিপিএ হিসাব")}
          </button>
        </div>
      )}
    </section>
  );
}

export function MobileDashboard() {
  const { s, t, go } = useApp(),
    p = s.policy;
  const r = history(s.terms, p, s.balance),
    last =
      s.terms.length > 1
        ? history(s.terms.slice(0, -1), p, s.balance)?.gpa
        : null;
  const delta = r?.gpa && last ? r.gpa.sub(last) : null,
    limit = num(s.prefs.degree);
  const draft = s.draft,
    count = draft.rows.filter(
      (x) => evaluate(x, draft.policy).state === "ok",
    ).length;
  return (
    <div className="phone-home">
      <div>
        <h1 lang="bn">গ্রেডের প্রতি মায়া ?</h1>
        {s.prefs.nickname && <p>{s.prefs.nickname}</p>}
      </div>
      <section className="black-card between">
        <div>
          <span>{t("Overall CGPA", "সামগ্রিক সিজিপিএ")}</span>
          <strong>
            {r?.gpa?.toFixed(p.precision) ?? "—"} <em>/ {p.max}</em>
          </strong>
        </div>
        {delta ? (
          <div className="delta">
            <b>
              {delta.lt(0) ? <TrendingDown /> : <TrendingUp />}
              {delta.gt(0) ? "+" : ""}
              {delta.toFixed(p.precision)}
            </b>
            <small>{t("vs. last term", "আগের সেমিস্টার থেকে")}</small>
          </div>
        ) : (
          <button onClick={() => go("/overall")}>
            {t("Overall", "সামগ্রিক")}
            <ArrowUpRight />
          </button>
        )}
      </section>
      {!r && (
        <p className="error">{t("Incompatible scales", "স্কেল মিলছে না")}</p>
      )}
      <SemesterBars />
      <div className="phone-tiles">
        <button onClick={() => go("/semesters")}>
          <span className="between">
            <BookOpen />
            <ArrowUpRight />
          </span>
          <strong>{r?.e.toString() ?? "—"}</strong>
          {t("Credits earned", "অর্জিত ক্রেডিট")}
          {limit && r && (
            <small>
              {t("Remaining", "বাকি")} ·{" "}
              {limit.gt(r.e) ? limit.sub(r.e).toString() : "0"}
            </small>
          )}
        </button>
        <button onClick={() => go("/target")}>
          <span className="between">
            <Target />
            <ArrowUpRight />
          </span>
          <strong>{t("Target CGPA", "লক্ষ্য সিজিপিএ")}</strong>
          {t("Plan next term", "পরের সেমিস্টারের পরিকল্পনা")}
        </button>
      </div>
      <button className="phone-action" onClick={() => go("/semester-gpa")}>
        <Calculator />
        <span>
          <b>{draft.name || t("Semester GPA", "সেমিস্টার জিপিএ")}</b>
          <small>
            {count} / {draft.rows.length}{" "}
            {t("courses graded", "কোর্সে গ্রেড দেওয়া হয়েছে")}
          </small>
        </span>
        {t("Continue", "চালিয়ে যান")}
        <ChevronRight />
      </button>
      <button className="phone-action" onClick={() => go("/batch-66-cse")}>
        <School />
        <span>
          <b>{t("Batch 66 Cse", "ব্যাচ ৬৬ সিএসই")}</b>
          <small>
            {t("Choose a semester and major", "সেমিস্টার ও মেজর বাছুন")}
          </small>
        </span>
        <ChevronRight />
      </button>
      <button className="outline" onClick={() => go("/report")}>
        <FileText />
        {t("Preview unofficial report", "অনানুষ্ঠানিক প্রতিবেদন দেখুন")}
      </button>
    </div>
  );
}

export function GradeButton({
  title,
  credits,
  policy,
  value,
  apply,
  placeholder,
}: {
  title: string;
  credits: string;
  policy: Policy;
  value: string;
  apply: (v: string) => void;
  placeholder?: string;
}) {
  const { t } = useApp(),
    [open, set] = useState(false);
  return (
    <>
      <button
        type="button"
        className="grade-pill"
        aria-label={title + " · " + t("Grade", "গ্রেড") + " " + value}
        onClick={() => set(true)}
      >
        {value || placeholder || t("Grade", "গ্রেড")}
        <ChevronDown />
      </button>
      {open && (
        <GradeSheet
          {...{ title, credits, policy, value, apply }}
          close={() => set(false)}
        />
      )}
    </>
  );
}
function GradeSheet({
  title,
  credits,
  policy,
  value,
  apply,
  close,
}: Parameters<typeof GradeButton>[0] & { close: () => void }) {
  const { t } = useApp(),
    ref = useRef<HTMLDialogElement>(null),
    [picked, pick] = useState(value);
  useLayoutEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="grade-sheet"
      aria-label={t("Choose a grade", "গ্রেড বাছুন")}
      onClose={close}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientY < e.currentTarget.getBoundingClientRect().top
        )
          ref.current?.close();
      }}
    >
      <div className="grip" />
      <div className="between">
        <div>
          <h2>{title}</h2>
          <p>
            {t("Choose a grade", "গ্রেড বাছুন")} · {credits}{" "}
            {t("credits", "ক্রেডিট")}
          </p>
        </div>
        <button
          aria-label={t("Close", "বন্ধ করুন")}
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="grade-grid">
        {policy.bands.map((b) => (
          <button
            type="button"
            aria-pressed={picked === b.label}
            key={b.label}
            onClick={() => pick(b.label)}
          >
            {b.label}
            <small>
              {Number(norm(b.points)).toFixed(Math.max(2, policy.precision))}
            </small>
          </button>
        ))}
      </div>
      <div className="flex">
        <button
          onClick={() => {
            apply("");
            close();
          }}
        >
          {t("Clear", "মুছুন")}
        </button>
        <button
          className="primary"
          disabled={!picked}
          onClick={() => {
            apply(picked);
            close();
          }}
        >
          {t("Apply grade", "গ্রেড দিন")}
          <Check />
        </button>
      </div>
    </dialog>
  );
}

export function DraftSummary({ x, graded }: { x: Term; graded: number }) {
  const { s, t } = useApp(),
    projected = useMemo(
      () => history([...s.terms, x], s.policy, s.balance),
      [s.terms, x, s.policy, s.balance],
    );
  return (
    <div className="phone-card draft-summary">
      <div className="between">
        <div>
          {t("Semester GPA", "সেমিস্টার জিপিএ")}
          <strong>{semester(x).gpa?.toFixed(x.policy.precision) ?? "—"}</strong>
        </div>
        <div>
          {t("Projected CGPA", "সম্ভাব্য সিজিপিএ")}
          <strong>{projected?.gpa?.toFixed(s.policy.precision) ?? "—"}</strong>
        </div>
      </div>
      <div className="grade-progress">
        {x.rows.map((c) => {
          const e = evaluate(c, x.policy);
          return (
            <i
              key={c.id}
              className={e.state === "ok" && e.count ? "done" : ""}
            />
          );
        })}
      </div>
      <small>
        {graded} / {x.rows.length} {t("graded", "গ্রেড হয়েছে")}
      </small>
    </div>
  );
}

export function TargetDial({
  target,
  want,
  minimum,
  maximum,
}: {
  target: string;
  want: (v: string) => void;
  minimum: string | null | undefined;
  maximum?: string;
}) {
  const { s, t } = useApp(),
    max = Number(norm(s.policy.max)),
    value = Number(norm(target)),
    prec = s.policy.precision;
  return (
    <div className="target-dial">
      <div className="ring">
        <svg viewBox="0 0 180 180" aria-hidden="true">
          <circle cx="90" cy="90" r="80" />
          <circle
            cx="90"
            cy="90"
            r="80"
            pathLength="100"
            strokeDasharray={(100 * Number(minimum || 0)) / max + " 100"}
          />
        </svg>
        <div>
          <small>{t("GPA needed", "প্রয়োজনীয় জিপিএ")}</small>
          <b>{minimum ?? "—"}</b>
          <small>
            {t("out of", "সর্বোচ্চ")} {s.policy.max}
          </small>
        </div>
      </div>
      <div className="between">
        <h3>
          <SlidersHorizontal /> {t("Your target", "আপনার লক্ষ্য")}
        </h3>
        <b>{Number.isFinite(value) && target ? value.toFixed(prec) : "—"}</b>
      </div>
      <input
        aria-label={t("Target CGPA slider", "লক্ষ্য সিজিপিএ স্লাইডার")}
        type="range"
        min="0"
        max={max}
        step={10 ** -prec}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => want(Number(e.target.value).toFixed(prec))}
      />
      <div className="between">
        <small>0</small>
        {maximum && (
          <small>
            {t("Achievable up to", "সর্বোচ্চ অর্জনযোগ্য")} {maximum}
          </small>
        )}
        <small>{s.policy.max}</small>
      </div>
    </div>
  );
}
