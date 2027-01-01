import { semesters, majors, plans } from "./batch66.json";
import { course, term, type Policy, type Term } from "./model";

export { semesters, majors, plans };
export type Template = (typeof semesters)[number];
export type Subject = Template["courses"][number];
export const label = (c: Subject) => c.code + " · " + c.name;
export const majorById = (id?: string) => majors.find((m) => m.id === id);
export const electiveTerm = (name: string) =>
  plans.some((p) => p.name === name && p.electives.length > 0);
export const titleTerm = "Fall 2026";
export const isTitle = (name: string, c: Subject) =>
  name === titleTerm && c.code === "CSE499";

export function templates(id?: string): Template[] {
  const major = majorById(id);
  return [
    ...semesters,
    ...plans.map((p) => {
      const courses: Subject[] = [...p.common];
      if (major)
        for (const index of p.electives) courses.push(major.courses[index]);
      if (p.project) courses.push(p.project);
      return { name: p.name, courses };
    }),
  ];
}
export function batchTerm(template: Template, policy: Policy): Term {
  return {
    ...term(policy, 0),
    name: template.name,
    rows: template.courses.map((c) =>
      course({ name: label(c), credits: String(c.credits) }),
    ),
  };
}

// Match by identity, never by row position. Old Fall drafts may lack Title Defense.
export function batchDraft(
  draft: Term,
  template: Template,
  blank?: Term,
): Term | undefined {
  if (draft.name !== template.name) return;
  const unused = new Set(draft.rows);
  const ordered: Term["rows"] = [];
  for (const [i, c] of template.courses.entries()) {
    const row = draft.rows.find(
      (r) =>
        r.mode === "letter" &&
        r.name === label(c) &&
        r.credits === String(c.credits),
    );
    if (row) {
      ordered.push(row);
      unused.delete(row);
    } else if (isTitle(template.name, c)) {
      if (blank) ordered.push(blank.rows[i]);
    } else return;
  }
  if (unused.size) return;
  return { ...draft, rows: ordered };
}

export function gradedTerm(x: Term, template: Template): Term {
  return {
    ...x,
    rows: x.rows.filter(
      (r, i) =>
        !isTitle(template.name, template.courses[i]) ||
        r.letter !== "" ||
        r.repeat !== "" ||
        !!r.marks ||
        !!r.point,
    ),
  };
}
