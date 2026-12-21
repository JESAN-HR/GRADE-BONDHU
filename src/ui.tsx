import {
  createContext,
  useContext,
  type ReactNode,
  type InputHTMLAttributes,
} from "react";
import { norm, num, type Total, history, evaluate } from "./engine";
import {
  type State,
  type Prefs,
  type Policy,
  type Term,
  zero,
  type Balance,
} from "./model";
export const brand = "Grade Bondhu";
export type T = (en: string, bn: string) => string;
export const Context = createContext<{
  s: State;
  change: (delta: Partial<State>) => void;
  prefs: (delta: Partial<Prefs>) => void;
  t: T;
  go: (path: string) => void;
  online: boolean;
  ready: boolean;
  lock: boolean;
  secure: () => void;
  atomic: (v: State) => Promise<boolean>;
}>(null!);
export const useApp = () => useContext(Context);
export function Field({
  label,
  value,
  set,
  decimal = false,
  ...props
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  decimal?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value">) {
  return (
    <label>
      <span>{label}</span>
      <input
        maxLength={decimal ? 32 : 160}
        inputMode={decimal ? "decimal" : undefined}
        value={value}
        onChange={(e) => set(e.target.value)}
        {...props}
      />
    </label>
  );
}
export function Select({
  label,
  value,
  set,
  options,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  options: readonly (string | readonly [string, string])[];
}) {
  return (
    <label>
      <span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => {
          const [v, l] = typeof o === "string" ? [o, o] : o;
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
    </label>
  );
}
export function Check({
  label,
  value,
  set,
}: {
  label: string;
  value: boolean;
  set: (b: boolean) => void;
}) {
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => set(e.target.checked)}
      />
      {label}
    </label>
  );
}
export function Panel({
  title,
  children,
  action,
  className = "",
}: {
  title?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      {(title || action) && (
        <div className="head">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      <div className="body">{children}</div>
    </section>
  );
}
export function Note({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p role={error ? "alert" : undefined} className={error ? "error" : "note"}>
      {children}
    </p>
  );
}
export function result(r: Total | null, p: Policy, t: T) {
  return r
    ? (r.gpa?.toFixed(p.precision) ??
        t("No graded credits yet", "এখনও গ্রেডযুক্ত ক্রেডিট নেই"))
    : t("Incompatible scales", "স্কেল মিলছে না");
}
export function ruleName(r: Policy["rule"], t: T) {
  return {
    best: t("Best grade", "সেরা গ্রেড"),
    all: t("All attempts", "সব প্রচেষ্টা"),
    latest: t("Latest grade", "সর্বশেষ গ্রেড"),
    capped: t("Latest, with cap", "সীমাসহ সর্বশেষ"),
  }[r];
}
export function Metrics({
  r,
  p,
  title = "CGPA",
  children,
}: {
  r: Total | null;
  p: Policy;
  title?: string;
  children?: ReactNode;
}) {
  const { t } = useApp();
  return (
    <div className="metrics">
      <div className="eyebrow">{title}</div>
      <strong className={r?.gpa ? "score" : "empty"} aria-live="polite">
        {result(r, p, t)}
      </strong>
      {children}
      {r && (
        <dl>
          {[
            [t("GPA credits", "গণনায় ক্রেডিট"), r.c],
            [t("Quality points", "কোয়ালিটি পয়েন্ট"), r.q],
            [t("Earned credits", "অর্জিত ক্রেডিট"), r.e],
            [t("Attempted here", "এখানে নেওয়া ক্রেডিট"), r.attempted],
          ].map(([label, value]) => (
            <div key={String(label)}>
              <dt>{String(label)}</dt>
              <dd>{String(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
export function Breakdown({
  terms,
  p,
  original = false,
  balance = zero,
}: {
  terms: Term[];
  p: Policy;
  original?: boolean;
  balance?: Balance;
}) {
  const { t } = useApp(),
    r = history(terms, p, balance, original);
  if (!r)
    return (
      <Note error>
        {t(
          "Select matching point systems. No conversion is assumed.",
          "একই পয়েন্ট স্কেল বাছুন। স্বয়ংক্রিয় রূপান্তর নেই।",
        )}
      </Note>
    );
  return (
    <details>
      <summary>{t("Calculation details", "হিসাবের বিবরণ")}</summary>
      <p>
        {t("Quality points ÷ counted credits", "কোয়ালিটি পয়েন্ট ÷ গণনায় ক্রেডিট")}{" "}
        · {r.q.toString()} ÷ {r.c.toString()}{" "}
        {r.c.gt(0) && "= " + result(r, p, t)}
      </p>
      <Note>
        {p.name} · {t("Half up", "অর্ধেকে উপরে")} ({p.precision}) ·{" "}
        {original ? t("As earned", "মূল ফল") : ruleName(p.rule, t)} ·{" "}
        {p.countF ? t("F counts", "F গণনা হয়") : t("F excluded", "F বাদ")}
      </Note>
      {num(balance.credits)?.gt(0) && (
        <p>
          {t("Opening balance", "আগের হিসাব")} ·{" "}
          {balance.quality || balance.gpa + " × " + balance.credits}
        </p>
      )}
      {terms.map((term) => (
        <div key={term.id}>
          <b>
            {term.name} · {term.policy.name}
          </b>
          {term.rows.map((c, i) => {
            const a = evaluate(c, term.policy),
              x = r.included.get(c.id);
            return (
              <p key={c.id}>
                {c.name || "#" + (i + 1)} ·{" "}
                {a.state === "ok"
                  ? a.grade +
                    " · " +
                    (x
                      ? x +
                        " × " +
                        norm(c.credits) +
                        " = " +
                        x.mul(norm(c.credits))
                      : a.count
                        ? t("Replaced", "প্রতিস্থাপিত")
                        : t("Excluded by rule", "নিয়মে বাদ"))
                  : a.state === "pending"
                    ? t("Pending", "অপেক্ষমান")
                    : t("Invalid", "ভুল")}
              </p>
            );
          })}
        </div>
      ))}
    </details>
  );
}
export function Incomplete() {
  const { t } = useApp();
  return (
    <Note>
      {t(
        "Enter all required numbers in range. Credits and maximum marks must be positive.",
        "সীমার মধ্যে সব সংখ্যা দিন। ক্রেডিট ও পূর্ণমান শূন্যের বেশি হতে হবে।",
      )}
    </Note>
  );
}
