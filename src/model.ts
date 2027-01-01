import { z } from "zod";
export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
const str = z.string().max(160),
  val = z.string().max(32),
  id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
export const statuses = [
  "W",
  "I",
  "Pending",
  "Audit",
  "Pass",
  "Fail",
  "Transfer",
  "Waived",
  "Non-credit",
] as const;
export const rules = ["best", "latest", "all", "capped"] as const;
export const policySchema = z.strictObject({
  id,
  version: z.number().int().positive(),
  name: str.min(1),
  max: val,
  precision: z.number().int().min(0).max(4),
  countF: z.boolean(),
  rule: z.enum(rules),
  cap: val,
  bands: z
    .array(
      z.strictObject({ min: val, label: val, points: val, pass: z.boolean() }),
    )
    .min(2)
    .max(50),
  special: z.record(
    z.enum(statuses),
    z.strictObject({ earned: z.boolean(), count: z.boolean() }),
  ),
});
export type Policy = z.infer<typeof policySchema>;
export const ugc: Policy = {
  id: "ugc",
  version: 1,
  name: "Bangladesh UGC",
  max: "4",
  precision: 2,
  countF: true,
  rule: "all",
  cap: "3",
  bands: [
    "80 A+ 4",
    "75 A 3.75",
    "70 A- 3.5",
    "65 B+ 3.25",
    "60 B 3",
    "55 B- 2.75",
    "50 C+ 2.5",
    "45 C 2.25",
    "40 D 2",
    "0 F 0",
  ].map((s) => {
    const [min, label, points] = s.split(" ");
    return { min, label, points, pass: label !== "F" };
  }),
  special: Object.fromEntries(
    statuses.map((k) => [k, { earned: k === "Pass", count: false }]),
  ) as Policy["special"],
};
const courseSchema = z.strictObject({
  id,
  name: str,
  credits: val,
  mode: z.enum(["letter", "marks", "point", "status"]),
  letter: val,
  marks: val,
  out: val,
  point: val,
  status: z.enum(statuses),
  repeat: z.string().max(80),
});
export type Course = z.infer<typeof courseSchema>;
export const course = (fields: Partial<Course> = {}): Course => ({
  id: uid(),
  name: "",
  credits: "3",
  mode: "letter",
  letter: "",
  point: "",
  marks: "",
  out: "100",
  status: "W",
  repeat: "",
  ...fields,
});
const date = z.iso.datetime();
export const termSchema = z.strictObject({
  id,
  name: str,
  session: str,
  policy: policySchema,
  rows: z.array(courseSchema).max(120),
  updated: date,
});
export type Term = z.infer<typeof termSchema>;
export const term = (policy = ugc, n = 1): Term => ({
  id: uid(),
  name: "",
  session: "",
  policy,
  updated: now(),
  rows: Array.from({ length: n }, () => course()),
});
export const modes = ["Light", "Dark", "Semi Dark", "System"] as const;
export const accents = [
  "Charcoal",
  "Emerald",
  "Blue",
  "Purple",
  "Gold",
  "Rose",
  "Cyan",
] as const;
export const fonts = [
  "Classic",
  "Source Serif 4",
  "Literata",
  "Newsreader",
  "Modern",
  "Plus Jakarta Sans",
  "System",
] as const;
export const appearance = {
  mode: "Semi Dark",
  accent: "Charcoal",
  font: "Modern",
  size: 100,
} as const;
const prefsSchema = z.strictObject({
  mode: z.enum(modes),
  accent: z.enum(accents),
  font: z.enum(fonts),
  size: z.number().int().min(90).max(150),
  lang: z.enum(["en", "bn"]),
  rail: z.boolean(),
  mask: z.boolean(),
  nickname: str,
  degree: val,
  batchMajor: val.optional(),
  remind: z.boolean(),
});
export type Prefs = z.infer<typeof prefsSchema>;
export const balanceSchema = z.strictObject({
  credits: val,
  gpa: val,
  quality: val,
  earned: val,
});
export type Balance = z.infer<typeof balanceSchema>;
export const zero: Balance = {
  credits: "0",
  gpa: "",
  quality: "",
  earned: "0",
};
const history = z.array(termSchema).max(160);
const scenarioSchema = z.strictObject({
  id,
  name: str,
  updated: date,
  base: history,
  future: history,
  policy: policySchema,
  balance: balanceSchema,
});
export type Scenario = z.infer<typeof scenarioSchema>;
export const stateSchema = z.strictObject({
  prefs: prefsSchema,
  policy: policySchema,
  custom: z.array(policySchema).max(50),
  balance: balanceSchema,
  terms: history,
  draft: termSchema,
  scenarios: z.array(scenarioSchema).max(50),
});
export type State = z.infer<typeof stateSchema>;
export const fresh = (): State => ({
  prefs: {
    ...appearance,
    lang: "en",
    rail: false,
    mask: false,
    nickname: "",
    degree: "",
    remind: false,
  },
  policy: ugc,
  custom: [],
  balance: zero,
  terms: [],
  draft: term(ugc, 3),
  scenarios: [],
});
