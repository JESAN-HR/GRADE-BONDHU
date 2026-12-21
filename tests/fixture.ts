import D from "decimal.js";
import cases from "../qa/grade-cases.json";
import { course, term, ugc, type Policy, type Course } from "../src/model";
import { marks, semester, weighted, exam, goal, history } from "../src/engine";
const row = (letter: string, credits = "3") =>
  course({
    letter,
    credits,
    ...(["I", "W"].includes(letter)
      ? ({ mode: "status", status: letter } as Partial<Course>)
      : {}),
  });
const sem = (rows: Course[], policy = ugc) => ({ ...term(policy), rows });

export function verifyCase(
  { kind, inputs: i, expected: e }: (typeof cases.cases)[number],
  expect: (value: unknown) => { toBe: (expected: unknown) => void },
) {
  switch (kind) {
    case "ugcMarks":
    case "rawMarks": {
      const m = marks(i.percent ?? i.earned!, i.possible);
      if (e.state) expect(m.state).toBe(e.state);
      else {
        expect(m.grade).toBe(e.grade);
        expect(m.points?.toFixed(2)).toBe(e.points);
      }
      break;
    }
    case "semester":
    case "repeat": {
      const p = {
        ...ugc,
        countF: i.countF ?? true,
        rule: (i.rule ?? "all") as Policy["rule"],
      };
      const a = i.chronologicalGrades?.map((g) => row(g, i.creditsEach));
      if (a && i.sameCourse) a[1].repeat = a[0].id;
      const r = a
        ? history(
            a.map((c) => sem([c], p)),
            p,
          )!
        : semester(
            sem(
              i.courses!.map((c) => row(c.grade, c.credits)),
              p,
            ),
          );
      expect(r.gpa?.toFixed(2) ?? null).toBe(e.displayGpa);
      expect(r.c.toString()).toBe(e.gpaCredits);
      expect(r.e.toString()).toBe(e.earnedCredits);
      if (e.qualityPoints) expect(r.q.toString()).toBe(e.qualityPoints);
      break;
    }
    case "weightedCgpa": {
      const r = weighted(i.terms!)!;
      expect(r.gpa?.toFixed(2)).toBe(e.displayCgpa);
      expect(r.q.toString()).toBe(e.qualityPoints);
      break;
    }
    case "target": {
      const r = goal(
        weighted([{ gpa: i.currentCgpa!, gpaCredits: i.gpaCredits! }])!,
        i.futureCredits!,
        i.target!,
      )!;
      expect(r.minimum !== null).toBe(e.reachable);
      expect(r.minimum).toBe(e.minimumDisplayedGpa);
      expect(r.maximum).toBe(e.maximumDisplayedCgpa);
      break;
    }
    case "finalExam": {
      const r = exam(
        new D(i.earnedWeightedPoints!),
        i.finalWeightPercent!,
        i.finalOutOf!,
        i.targetPercent!,
        i.markIncrement!,
      )!;
      expect(r.raw.toString()).toBe(e.requiredRawMarks);
      expect(r.percent.toFixed(2)).toBe(e.requiredPercentBeforeIncrement);
      break;
    }
    default:
      throw Error(kind);
  }
}
