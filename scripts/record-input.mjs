import { z } from "zod";
const label = z.string().trim().min(1).max(240);
const positive = z.number().positive().max(1000);
const grade = z.number().min(0).max(4);
// z.object strips extra fields. Never copy the supplied student object.
const schema = z.object({
  major: z.string().max(32).optional(),
  completedSemesters: z
    .array(
      z.object({
        name: label,
        portalSgpa: grade,
        courses: z
          .array(
            z.object({
              code: label,
              name: label,
              credits: positive,
              grade: label,
              gradePoint: grade,
              provisional: z.boolean().optional(),
            }),
          )
          .min(1)
          .max(120),
      }),
    )
    .min(1)
    .max(60),
  plannedSemesters: z.array(label).max(60),
  degreeCredits: positive,
});
export function readRecord(markdown) {
  const match = markdown.match(/\x60{3}json\s*([\s\S]*?)\x60{3}/i);
  const raw = JSON.parse(match?.[1] ?? markdown);
  return schema.parse({
    degreeCredits: raw.student?.degreeCredits,
    ...(raw.student?.major ? { major: raw.student.major } : {}),
    completedSemesters: raw.completedSemesters,
    plannedSemesters: raw.plannedSemesters,
  });
}
