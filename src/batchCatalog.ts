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
