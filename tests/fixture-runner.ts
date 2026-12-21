import { verifyCase } from "./fixture";
import cases from "../qa/grade-cases.json";
export function check() {
  for (const item of cases.cases)
    verifyCase(item, (value) => ({
      toBe: (expected) => {
        if (value !== expected) throw Error(item.id);
      },
    }));
  return cases.cases.length;
}
