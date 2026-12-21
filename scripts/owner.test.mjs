import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { seal, unseal } from "../server/vault.mjs";
import { createOwnerHandler } from "../server/owner-handler.mjs";
import { readRecord } from "./record-input.mjs";
const password = randomBytes(24).toString("base64url");
const record = readRecord(
  JSON.stringify({
    student: { id: "privateId", degreeCredits: 145 },
    completedSemesters: [
      {
        name: "Test term",
        portalSgpa: 4,
        privateNote: "secret",
        courses: [
          {
            code: "EX1",
            name: "Example",
            gradePoint: 4,
            grade: "A+",
            credits: 3,
            extra: "ignored",
          },
        ],
      },
    ],
    plannedSemesters: ["Next"],
  }),
);
const online = await seal(record, password, false);
const headers = {
  host: "example.test",
  origin: "https://example.test",
  "content-type": "application/json",
  "sec-fetch-site": "same-origin",
};
const request = (handler, changes = {}) =>
  new Promise((resolve, reject) => {
    const response = {
      headers: {},
      setHeader(name, value) {
        this.headers[name] = value;
      },
      end(body) {
        resolve({
          status: this.statusCode,
          headers: this.headers,
          body: JSON.parse(body),
        });
      },
    };
    handler(
      { method: "POST", headers, body: { password }, ...changes },
      response,
    ).catch(reject);
  });
test("extract only allowed fields, authenticated encryption and environment isolation", async () => {
  assert.doesNotMatch(JSON.stringify(record), /privateId|secret|ignored/);
  assert.deepEqual(await unseal(online, password, false), record);
  assert.notEqual(await seal(record, password, false), online);
  await assert.rejects(unseal(online, password, true));
  const bytes = Buffer.from(online.slice(3), "base64");
  bytes[50] ^= 1;
  await assert.rejects(
    unseal("v1." + bytes.toString("base64"), password, false),
  );
  await assert.rejects(seal(record, "short", false));
  const local = await seal(record, password, true);
  assert.equal(
    (await request(createOwnerHandler({ readVault: () => local }))).status,
    503,
  );
});
test("password is required, and credentials, queries and decrypted responses cannot be cached", async () => {
  const handler = createOwnerHandler({ readVault: () => online });
  for (const [changes, expected] of [
    [{ method: "GET" }, 405],
    [{ headers: { ...headers, origin: "https://different.example" } }, 403],
    [{ headers: { ...headers, "content-type": "text/plain" } }, 415],
    [{ headers: { ...headers, "content-length": "9999" } }, 413],
    [{ body: {} }, 400],
    [{ body: { password: "incorrect" } }, 401],
    [{}, 200],
  ]) {
    const res = await request(handler, changes);
    assert.equal(res.status, expected);
    assert.match(res.headers["Cache-Control"], /no-store/);
    assert.equal(res.headers["Vercel-CDN-Cache-Control"], "no-store");
    assert.deepEqual(res.body, expected === 200 ? record : {});
  }
});
test("five failed attempts trigger a per-instance cooldown", async () => {
  let tick = 1;
  const handler = createOwnerHandler({
    readVault: () => online,
    now: () => tick,
  });
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await request(handler, { body: { password: "wrong" } })).status,
      401,
    );
  assert.equal((await request(handler)).status, 429);
  tick += 60000;
  assert.equal((await request(handler)).status, 200);
});
