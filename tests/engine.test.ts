import { describe, it, expect } from "vitest";
import D from "decimal.js";
import cases from "../qa/grade-cases.json";
import { course, term, ugc, type Course } from "../src/model";
import {
  marks,
  semester,
  weighted,
  exam,
  goal,
  history,
  validScale,
  validLinks,
  mix,
  num,
  opening,
} from "../src/engine";
const row = (letter: string, credits = "3") =>
  course({
    letter,
    credits,
    ...(["I", "W"].includes(letter)
      ? ({ mode: "status", status: letter } as Partial<Course>)
      : {}),
  });
const sem = (rows: Course[], policy = ugc) => ({ ...term(policy), rows });
import { verifyCase } from "./fixture";
describe.each(["web", "android"])("shared %s engine", () => {
  it("has exactly 50 unique cases", () => {
    expect(cases.cases.length).toBe(50);
    expect(new Set(cases.cases.map((c) => c.id)).size).toBe(50);
  });
  it.each(cases.cases)("$id $kind", (item) => verifyCase(item, expect));
});
it("does not merge names and preserves ordering invariants", () => {
  const a = { ...row("A−"), name: "Physics" },
    b = { ...row("F"), name: "Physics" };
  expect(semester(sem([a, b])).gpa?.toString()).toBe("1.75");
  expect(semester(sem([b, a])).q.toString()).toBe("10.5");
  b.repeat = a.id;
  expect(validLinks([sem([a]), sem([b, { ...b, id: "again" }])])).toBe(false);
  expect(
    history([sem([a]), sem([{ ...b, letter: "A+" }])], {
      ...ugc,
      rule: "capped",
    })!.gpa?.toString(),
  ).toBe("3");
});
it("keeps exact totals and bounded summaries", () => {
  const ts = Array.from({ length: 120 }, () =>
    sem([row("A", "0.75"), row("B", "0.25")]),
  );
  const r = history(ts)!;
  expect(r.q.toString()).toBe("427.5");
  expect(r.gpa?.lte(4)).toBe(true);
  expect(
    r.gpa?.eq(weighted([{ gpa: "3.5625", gpaCredits: "120" }])!.gpa!),
  ).toBe(true);
  expect(history(ts, { ...ugc, max: "5" })).toBeNull();
});
it("validates full coverage, input bounds and unique labels", () => {
  expect(validScale(ugc)).toBe(true);
  expect(validScale({ ...ugc, bands: ugc.bands.slice(0, -1) })).toBe(false);
  expect(validScale({ ...ugc, bands: [ugc.bands[0], ...ugc.bands] })).toBe(
    false,
  );
  for (const s of ["1,2", "-1", "Infinity", "1e2", "1..1", " "])
    expect(num(s)).toBeNull();
  expect(
    opening(
      { credits: "0", quality: "", gpa: "", earned: "0" },
      ugc,
    )?.q.toString(),
  ).toBe("0");
  expect(marks("399.95", "500").grade).toBe("A");
});
it("rounds upward and checks reachability", () => {
  const a = semester(sem([row("B", "1")]));
  expect(goal(a, "3", "3.1")?.minimum).toBe("3.14");
  expect(goal(a, "0", "4")).toBeNull();
  expect(mix([new D(3)], new D(12), ugc)).toEqual(["A+"]);
  expect(exam(new D(47), "40", "80", "99", "1")?.impossible).toBe(true);
  expect(exam(new D(47), "40", "80", "40", "1")?.achieved).toBe(true);
  expect(exam(new D(0), "0", "80", "40", "1")).toBeNull();
});
