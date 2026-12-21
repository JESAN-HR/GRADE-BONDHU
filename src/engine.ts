import D from "decimal.js";
import {
  ugc,
  statuses,
  zero,
  type Balance,
  type Course,
  type Policy,
  type Term,
} from "./model";
D.set({
  precision: 60,
  rounding: D.ROUND_HALF_UP,
  toExpNeg: -40,
  toExpPos: 50,
});
export const norm = (s: string) =>
  s
    .trim()
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 2534))
    .replace(/[−–‐]/g, "-");
export function num(
  s: string,
  max: D.Value = "999999999999",
  positive = false,
) {
  const n = norm(s);
  if (!/^(?:\d{1,12}(?:\.\d{1,10})?|\.\d{1,10})$/.test(n)) return null;
  const x = new D(n);
  return x.gt(max) || (positive && x.isZero()) ? null : x;
}
export const pos = (s: string) => num(s, 999999, true);
export function validScale(p: Policy) {
  let last = new D(101);
  const labels = new Set<string>(statuses.map((k) => k.toUpperCase()));
  if (!num(p.max, 100, true) || !num(p.cap, norm(p.max))) return false;
  for (const b of p.bands) {
    const min = num(b.min, 100),
      label = norm(b.label).toUpperCase();
    if (
      !min ||
      min.gte(last) ||
      !num(b.points, norm(p.max)) ||
      !label ||
      labels.has(label) ||
      b.label !== norm(b.label)
    )
      return false;
    labels.add(label);
    last = min;
  }
  return (
    last.eq(0) &&
    p.bands.some((b) => new D(norm(b.points)).eq(norm(p.max))) &&
    !p.special["Non-credit"].count &&
    !p.special["Non-credit"].earned
  );
}
export function marks(s: string, out = "100", p = ugc) {
  if (!norm(s)) return { state: "pending" } as const;
  const m = pos(out),
    x = m && num(s, m);
  if (!m || !x) return { state: "invalid" } as const;
  const band = p.bands.find((b) => x.mul(100).gte(m.mul(norm(b.min))))!;
  return {
    state: "ok",
    grade: band.label,
    points: new D(norm(band.points)),
    percent: x.mul(100).div(m),
  } as const;
}
export function evaluate(row: Course, p: Policy) {
  const { mode, letter, point, status } = row;
  const c =
    mode === "status" && status === "Non-credit"
      ? num(row.credits, 999999)
      : pos(row.credits);
  const value =
    mode === "status"
      ? status
      : mode === "marks"
        ? row.marks
        : mode === "point"
          ? point
          : letter;
  if (!c) return { state: "invalid" } as const;
  if (!norm(value)) return { state: "pending" } as const;
  let grade = norm(letter),
    points = new D(0),
    pass: boolean,
    count: boolean;
  if (mode === "status") {
    const rule = p.special[status];
    grade = status;
    pass = rule.earned;
    count = rule.count;
    if (count) {
      const x = num(point, norm(p.max));
      if (!x) return { state: "invalid" } as const;
      points = x;
    }
  } else if (mode === "point") {
    const x = num(point, norm(p.max));
    if (!x) return { state: "invalid" } as const;
    points = x;
    const match = p.bands.filter((b) => x.eq(norm(b.points)));
    grade = match.length === 1 ? match[0].label : "GP " + x;
    if (match.some((b) => b.pass) && match.some((b) => !b.pass))
      return { state: "invalid" } as const;
    pass = match.length ? match.every((b) => b.pass) : x.gt(0);
    count = pass || p.countF;
  } else {
    if (mode === "marks") {
      const m = marks(row.marks, row.out, p);
      if (m.state !== "ok") return m;
      grade = m.grade;
    }
    const b = p.bands.find((b) => b.label === grade);
    if (!b) return { state: "invalid" } as const;
    points = new D(norm(b.points));
    pass = b.pass;
    count = pass || p.countF;
  }
  return {
    state: "ok",
    grade,
    points,
    pass,
    count,
    c: grade === "Non-credit" ? new D(0) : c,
  } as const;
}
export function opening(b: Balance, p: Policy) {
  const c = num(b.credits),
    e = num(b.earned);
  const gp = num(b.gpa, norm(p.max));
  const q =
    c &&
    (norm(b.quality)
      ? num(b.quality, c.mul(norm(p.max)))
      : c.eq(0)
        ? new D(0)
        : gp?.mul(c));
  if (!c || !e || !q || (!c.eq(0) && norm(b.quality) && norm(b.gpa)))
    return null;
  return { c, q, e };
}
export function sums(
  q = new D(0),
  c = new D(0),
  e = new D(0),
  attempted = new D(0),
) {
  return { q, c, e, attempted, gpa: c.gt(0) ? q.div(c) : null };
}
export type Total = ReturnType<typeof sums>;
export function history(
  terms: Term[],
  p: Policy = terms.at(-1)?.policy ?? ugc,
  balance: Balance = zero,
  original = false,
) {
  const start = opening(balance, p);
  if (!start || terms.some((t) => !new D(norm(t.policy.max)).eq(norm(p.max))))
    return null;
  let { q, c, e } = start,
    attempted = new D(0);
  const groups = new Map<
      string,
      { id: string; c: D; x: D; pass: boolean; count: boolean }[]
    >(),
    roots = new Map<string, string>();
  const included = new Map<string, D>();
  for (const t of terms)
    for (const row of t.rows) {
      const a = evaluate(row, t.policy);
      if (a.state !== "ok") continue;
      const root = roots.get(row.repeat) ?? row.id;
      roots.set(row.id, root);
      const group = groups.get(root) ?? [];
      const x =
        !original && row.repeat && p.rule === "capped"
          ? D.min(a.points, norm(p.cap))
          : a.points;
      group.push({ id: row.id, c: a.c, x, pass: a.pass, count: a.count });
      groups.set(root, group);
      attempted = attempted.add(a.c);
    }
  for (const list of groups.values()) {
    const earned = list.find((a) => a.pass);
    if (earned) e = e.add(earned.c);
    let eligible = list.filter((a) => a.count);
    if (!original && eligible.length && p.rule !== "all")
      eligible = [
        p.rule === "best"
          ? eligible.reduce((a, b) => (a.x.gte(b.x) ? a : b))
          : eligible.at(-1)!,
      ];
    for (const a of eligible) {
      q = q.add(a.c.mul(a.x));
      c = c.add(a.c);
      included.set(a.id, a.x);
    }
  }
  return { ...sums(q, c, e, attempted), included };
}
export const semester = (t: Term) => history([t], t.policy, zero, true)!;
export function combine(...ts: Total[]) {
  return ts.reduce(
    (a, b) =>
      sums(
        a.q.add(b.q),
        a.c.add(b.c),
        a.e.add(b.e),
        a.attempted.add(b.attempted),
      ),
    sums(),
  );
}
export function weighted(rows: { gpa: string; gpaCredits: string }[], p = ugc) {
  const parts: Total[] = [];
  for (const r of rows) {
    const x = num(r.gpa, norm(p.max)),
      c = pos(r.gpaCredits);
    if (!x || !c) return null;
    parts.push(sums(x.mul(c), c));
  }
  return combine(...parts);
}
export function goal(current: Total, future: string, target: string, p = ugc) {
  const r = pos(future),
    max = new D(norm(p.max)),
    t = num(target, max);
  if (!r || !t) return null;
  const c = current.c.add(r),
    need = t.mul(c).sub(current.q),
    possible = current.q.add(r.mul(max));
  return {
    minimum: need.gt(max.mul(r))
      ? null
      : D.max(0, need).div(r).toFixed(p.precision, D.ROUND_CEIL),
    guaranteed: need.lte(0),
    maximum: possible.div(c).toFixed(p.precision),
    more: t.lt(max)
      ? D.max(0, t.mul(current.c).sub(current.q))
          .div(max.sub(t))
          .ceil()
          .toString()
      : null,
    need,
  };
}
export function mix(credits: D[], need: D, p: Policy) {
  const bands = p.bands
    .slice()
    .sort((a, b) => new D(norm(a.points)).cmp(norm(b.points)));
  const selected = credits.map(() => bands.length - 1);
  let q = D.sum(...credits).mul(norm(p.max));
  if (q.lt(need)) return null;
  for (let level = bands.length - 1; level > 0; level--)
    for (let i = 0; i < credits.length; i++) {
      if (selected[i] !== level) continue;
      const next = q.sub(
        credits[i].mul(
          new D(norm(bands[level].points)).sub(norm(bands[level - 1].points)),
        ),
      );
      if (next.gte(need) && bands[level - 1].pass) {
        q = next;
        selected[i]--;
      }
    }
  return q.gte(need) ? selected.map((i) => bands[i].label) : null;
}
export function exam(
  earned: D,
  weight: string,
  out: string,
  target: string,
  increment: string,
) {
  const w = num(weight, 100, true),
    m = pos(out),
    t = num(target, 100),
    step = m && num(increment, m, true);
  if (!w || !m || !t || !step || earned.lt(0) || earned.add(w).gt(100))
    return null;
  const needed = D.max(0, t.sub(earned)),
    raw = needed.mul(m).div(w.mul(step)).ceil().mul(step);
  return {
    raw,
    percent: needed.mul(100).div(w),
    impossible: raw.gt(m),
    achieved: needed.eq(0),
  };
}
export function validLinks(terms: Term[]) {
  const roots = new Map<string, string>();
  return terms.every((t) => {
    const prior = new Map(roots),
      used = new Set<string>();
    return t.rows.every((r) => {
      const root = r.repeat ? prior.get(r.repeat) : r.id;
      if (!root || roots.has(r.id) || used.has(root)) return false;
      roots.set(r.id, root);
      used.add(root);
      return true;
    });
  });
}
