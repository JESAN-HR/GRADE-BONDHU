import "fake-indexeddb/auto";
import { DatabaseSync } from "node:sqlite";
import Dexie from "dexie";
import { expect, it, vi } from "vitest";
import {
  WebStore,
  sqliteStore,
  Stale,
  Writer,
  type Repository,
} from "../src/storage";
import { fresh, course, term, uid } from "../src/model";
import { decode, encode, merge, validate } from "../src/backup";
const fixture = () => ({
  ...fresh(),
  terms: [{ ...term(), rows: [course({ name: "ইংরেজি", letter: "A" })] }],
});
async function sql() {
  const db = new DatabaseSync(":memory:");
  return sqliteStore({
    query: async (q, v = []) => ({
      values: db.prepare(q).all(...(v as string[])),
    }),
    run: async (q, v = []) => ({
      changes: {
        changes: Number(db.prepare(q).run(...(v as string[])).changes),
      },
    }),
  });
}
it.each(["SQLite", "IndexedDB"])(
  "%s commits and rejects stale revisions",
  async (name) => {
    const r: Repository = name === "SQLite" ? await sql() : new WebStore(uid());
    const a = await r.read();
    expect(a.rev).toBe(0);
    const data = fixture();
    await r.write(0, data);
    expect((await r.read()).data).toEqual(data);
    await r.write(1, fresh());
    await expect(r.write(1, data)).rejects.toBeInstanceOf(Stale);
    expect((await r.read()).data.terms.length).toBe(0);
  },
);
it("rolls back an interrupted IndexedDB upgrade and later migrates v1", async () => {
  const name = uid(),
    old = new Dexie(name),
    data = fixture();
  old.version(1).stores({ snap: "key" });
  await old.table("snap").put({ key: "current", data });
  old.close();
  const crash = new Dexie(name);
  crash.version(1).stores({ snap: "key" });
  crash
    .version(2)
    .stores({ snap: "key" })
    .upgrade(async (tx) => {
      await tx.table("snap").clear();
      throw Error("interrupt");
    });
  await expect(crash.open()).rejects.toThrow();
  crash.close();
  expect(await new WebStore(name).read()).toMatchObject({ data, rev: 1 });
});
it("retains newest changes after quota failure", async () => {
  const db = new WebStore(uid()),
    notify = vi.fn(),
    writer = new Writer(db, 0, notify);
  vi.spyOn(db, "write").mockRejectedValueOnce(
    new DOMException("full", "QuotaExceededError"),
  );
  const data = fixture();
  writer.save(data);
  await vi.waitFor(() => expect(writer.status).toBe("error"));
  expect((await db.read()).rev).toBe(0);
  await writer.flush();
  expect(writer.status).toBe("saved");
  expect((await db.read()).data).toEqual(data);
});
it("crosses both adapters, rejects damage, duplicate attempts and wrong passwords", async () => {
  const a = new WebStore(uid()),
    b = await sql(),
    data = fixture();
  await a.write(0, data);
  const plain = await encode((await a.read()).data, "");
  await b.write(0, (await decode(plain, "")).data);
  const protectedFile = await encode((await b.read()).data, "synthetic");
  await expect(decode(protectedFile, "wrong")).rejects.toThrow();
  await expect(decode(plain.replace("ইংরেজি", "!"), "")).rejects.toThrow();
  await expect(
    decode(plain.replace("GradeBondhu/1", "GradeBondhu/8"), ""),
  ).rejects.toThrow();
  const recovered = (await decode(protectedFile, "synthetic")).data;
  expect(merge(data, recovered)).toEqual(data);
  expect(() =>
    validate({ ...data, terms: [...data.terms, ...data.terms] }),
  ).toThrow();
  data.terms[0].rows[0].credits = "-1";
  expect(() => validate(data)).toThrow();
});
