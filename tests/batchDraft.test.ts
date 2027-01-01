import { expect, test } from "vitest";
import {
  batchDraft,
  batchTerm,
  gradedTerm,
  semesters,
  templates,
  majors,
} from "../src/batchCatalog";
import { course, ugc } from "../src/model";
import { semester } from "../src/engine";

test("Fall registration drafts preserve grade associations without adding the deferred credit", () => {
  const template = semesters.find((t) => t.name === "Fall 2026")!;
  const draft = batchTerm(template, ugc);
  const codes = ["CSE316", "CSE323", "CSE324", "CSE326", "CSE328"];
  const grades = ["C", "A+", "B-", "A-", "D"];
  draft.rows = codes.map((code, i) => ({
    ...draft.rows.find((r) => r.name.startsWith(code))!,
    letter: grades[i],
  }));
  const title = course({ name: "CSE499 · FYDP (Title Defense)", credits: "1" });
  draft.rows.push(title);
  const revised = batchDraft(draft, template)!;
  expect(revised.rows).toHaveLength(6);
  expect(gradedTerm(revised, template).rows).toHaveLength(5);
  expect(revised.rows.map((r) => r.letter)).toEqual([
    "A+",
    "C",
    "B-",
    "D",
    "A-",
    "",
  ]);
  expect(semester(revised).c.toNumber()).toBe(13.5);
  expect(draft.rows).toHaveLength(6);
  title.letter = "B";
  expect(semester(batchDraft(draft, template)!).c.toNumber()).toBe(14.5);
});

test("each major completes the degree without a duplicate project", () => {
  for (const m of majors) {
    const catalog = templates(m.id);
    expect(catalog).toHaveLength(11);
    expect(
      catalog
        .map((t) => t.courses.reduce((v, c) => v + c.credits, 0))
        .slice(-4),
    ).toEqual([14.5, 15.5, 12, 9]);
    expect(
      catalog.flatMap((t) => t.courses).reduce((a, c) => a + c.credits, 0),
    ).toBe(154.5);
  }
});
