import { semesters, planned } from "./batch66.json";
import { course, term, type Policy, type Term } from "./model";

export { semesters, planned };
export type Template = (typeof semesters)[number];
export const label = (c: Template["courses"][number]) =>
  c.code + " · " + c.name;

export function batchTerm(template: Template, policy: Policy): Term {
  return {
    ...term(policy, 0),
    name: template.name,
    rows: template.courses.map((c) =>
      course({ name: label(c), credits: String(c.credits) }),
    ),
  };
}

// Match by course identity so the original registration order can resume safely.
export function batchDraft(draft: Term, template: Template): Term | undefined {
  if (draft.name !== template.name) return;
  const rows = draft.rows.filter(
    (row) =>
      !(
        template.name === "Fall 2026" &&
        row.name === "CSE499 · FYDP (Title Defense)" &&
        row.credits === "1" &&
        row.mode === "letter" &&
        !row.letter &&
        !row.repeat &&
        !row.marks &&
        !row.point
      ),
  );
  if (rows.length !== template.courses.length) return;
  const ordered: Term["rows"] = [];
  for (const c of template.courses) {
    const row = rows.find(
      (r) =>
        r.mode === "letter" &&
        r.name === label(c) &&
        r.credits === String(c.credits),
    );
    if (!row) return;
    ordered.push(row);
  }
  return { ...draft, rows: ordered };
}
