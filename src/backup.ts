import { z } from "zod";
import { stateSchema, now, type State, type Term } from "./model";
import {
  evaluate,
  validScale,
  validLinks,
  opening,
  num,
  history,
} from "./engine";
const enc = new TextEncoder(),
  format = "GradeBondhu/1";
export const maxSize = 16 * 1024 * 1024;
function b64(buffer: ArrayBuffer) {
  const a = new Uint8Array(buffer);
  let raw = "";
  for (let i = 0; i < a.length; i += 30000)
    raw += String.fromCharCode(...a.subarray(i, i + 30000));
  return btoa(raw);
}
function bytes(s: string) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function encode(data: State, password: string) {
  const payload = JSON.stringify({ date: now(), data });
  if (!password)
    return JSON.stringify({
      format,
      payload,
      sha256: b64(await crypto.subtle.digest("SHA-256", enc.encode(payload))),
    });
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: enc.encode(format) },
    await derive(password, salt),
    enc.encode(payload),
  );
  return JSON.stringify({
    format,
    salt: b64(salt.buffer),
    iv: b64(iv.buffer),
    cipher: b64(cipher),
  });
}
function unique(items: { id: string }[]) {
  return new Set(items.map((x) => x.id)).size === items.length;
}
function validHistory(terms: Term[]) {
  return (
    unique(terms) &&
    validLinks(terms) &&
    terms.every(
      (x) =>
        validScale(x.policy) &&
        x.rows.length &&
        x.rows.every((c) => evaluate(c, x.policy).state === "ok"),
    )
  );
}
export function validate(s: State) {
  stateSchema.parse(s);
  if (
    !validScale(s.policy) ||
    !validScale(s.draft.policy) ||
    s.custom.some((p) => !validScale(p)) ||
    !unique(s.custom) ||
    !unique(s.scenarios) ||
    !validHistory(s.terms) ||
    !unique([...s.terms, s.draft]) ||
    !validLinks([...s.terms, s.draft]) ||
    !opening(s.balance, s.policy) ||
    !history(s.terms, s.policy, s.balance) ||
    (s.prefs.degree && !num(s.prefs.degree)) ||
    s.scenarios.some(
      (a) =>
        !validScale(a.policy) ||
        !validHistory([...a.base, ...a.future]) ||
        !history([...a.base, ...a.future], a.policy, a.balance),
    ) ||
    JSON.stringify(s).length > 3000000
  )
    throw Error("Invalid");
  return s;
}
const str = z.string(),
  head = { format: z.literal(format) };
export async function decode(text: string, password: string) {
  if (enc.encode(text).length > maxSize) throw Error("Size");
  const file = z
    .union([
      z.strictObject({ ...head, payload: str, sha256: str }),
      z.strictObject({
        ...head,
        salt: str.length(24),
        iv: str.length(16),
        cipher: str,
      }),
    ])
    .parse(JSON.parse(text));
  let json: string;
  if ("cipher" in file) {
    const salt = bytes(file.salt),
      iv = bytes(file.iv);
    if (salt.length !== 16 || iv.length !== 12 || !password)
      throw Error("Invalid");
    json = new TextDecoder("utf-8", { fatal: true }).decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv, additionalData: enc.encode(format) },
        await derive(password, salt),
        bytes(file.cipher),
      ),
    );
  } else {
    json = file.payload;
    if (
      file.sha256 !==
      b64(await crypto.subtle.digest("SHA-256", enc.encode(json)))
    )
      throw Error("Damaged");
  }
  const result = z
    .strictObject({ date: z.iso.datetime(), data: stateSchema })
    .parse(JSON.parse(json));
  validate(result.data);
  return result;
}
function union<T extends { id: string }>(a: T[], b: T[]) {
  return [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
}
export function merge(a: State, b: State) {
  const draftPromoted = b.terms.some((t) => t.id === a.draft.id);
  if (draftPromoted)
    throw Error("The current draft conflicts with an imported semester");
  return validate({
    ...a,
    terms: union(a.terms, b.terms),
    scenarios: union(a.scenarios, b.scenarios),
    custom: union(a.custom, b.custom),
  });
}
