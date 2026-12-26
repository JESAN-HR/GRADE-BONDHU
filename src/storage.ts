import Dexie from "dexie";
import { Capacitor } from "@capacitor/core";
import { fresh, stateSchema, type State } from "./model";
export const native = Capacitor.getPlatform() === "android";
export type Snapshot = { rev: number; data: State };
export interface Repository {
  read(): Promise<Snapshot>;
  write(rev: number, data: State): Promise<void>;
}
const check = (r: number, s: State) => {
  if (!Number.isSafeInteger(r) || r < 0 || JSON.stringify(s).length > 3000000)
    throw Error("limit");
  stateSchema.parse(s);
};
export class Stale extends Error {}
export class WebStore extends Dexie implements Repository {
  constructor(name = "gradebondhu") {
    super(name);
    this.version(1).stores({ snap: "key" });
    this.version(2)
      .stores({ snap: "key" })
      .upgrade((tx) =>
        tx
          .table("snap")
          .toCollection()
          .modify((s) => {
            s.rev ??= 1;
            s.data = {
              ...fresh(),
              ...s.data,
              prefs: { ...fresh().prefs, ...s.data.prefs },
            };
          }),
      );
    this.version(3)
      .stores({ snap: "key" })
      .upgrade((tx) =>
        tx
          .table("snap")
          .toCollection()
          .modify((s) => {
            const p = s.data.prefs;
            if (
              p.accent === "Emerald" &&
              p.mode === "Semi Dark" &&
              p.font === "Modern"
            )
              p.accent = "Charcoal";
          }),
      );
  }
  async read() {
    const s = (await this.table("snap").get("current")) ?? {
      rev: 0,
      data: fresh(),
    };
    check(s.rev, s.data);
    return s as Snapshot;
  }
  async write(rev: number, data: State) {
    check(rev, data);
    await this.transaction("rw", this.table("snap"), async () => {
      const t = this.table("snap");
      if (((await t.get("current"))?.rev ?? 0) !== rev) throw new Stale();
      await t.put({ key: "current", rev: rev + 1, data });
    });
  }
}
export type Sql = {
  query: (
    sql: string,
    values?: unknown[],
  ) => Promise<{ values?: Record<string, unknown>[] }>;
  run: (
    sql: string,
    values?: unknown[],
  ) => Promise<{ changes?: { changes?: number } }>;
};
export async function sqliteStore(db: Sql): Promise<Repository> {
  await db.run(
    "CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, payload TEXT NOT NULL)",
  );
  const info = (
    await db.query("SELECT name FROM pragma_table_info('snapshots')")
  ).values;
  if (!info?.some((c) => c.name === "rev"))
    await db.run(
      "ALTER TABLE snapshots ADD COLUMN rev INTEGER NOT NULL DEFAULT 1",
    );
  return {
    async read() {
      const head = (
        await db.query(
          "SELECT rev, length(payload) AS n FROM snapshots WHERE id=1",
        )
      ).values?.[0];
      if (!head) return { rev: 0, data: fresh() };
      let raw = "";
      for (let i = 1; i <= Number(head.n); i += 100000) {
        const part = (
          await db.query(
            "SELECT substr(payload,?,100000) AS part FROM snapshots WHERE id=1 AND rev=?",
            [i, head.rev],
          )
        ).values?.[0];
        if (!part) throw new Stale();
        raw += part.part;
      }
      const data = JSON.parse(raw);
      check(Number(head.rev), data);
      return { rev: Number(head.rev), data };
    },
    async write(rev, data) {
      check(rev, data);
      const r =
        rev === 0
          ? await db.run(
              "INSERT OR IGNORE INTO snapshots (id,rev,payload) VALUES (1,1,?)",
              [JSON.stringify(data)],
            )
          : await db.run(
              "UPDATE snapshots SET payload=?, rev=rev+1 WHERE id=1 AND rev=?",
              [JSON.stringify(data), rev],
            );
      if (r.changes?.changes !== 1) throw new Stale();
    },
  };
}
export async function repository(): Promise<Repository> {
  if (!native) return new WebStore();
  const { SQLiteConnection, CapacitorSQLite } =
    await import("@capacitor-community/sqlite");
  const conn = new SQLiteConnection(CapacitorSQLite);
  // A WebView reload resets the JS connection list while the native plugin can stay alive.
  await conn.checkConnectionsConsistency();
  const db = (await conn.isConnection("gradebondhu", false)).result
    ? await conn.retrieveConnection("gradebondhu", false)
    : await conn.createConnection(
        "gradebondhu",
        false,
        "no-encryption",
        1,
        false,
      );
  await db.open();
  return sqliteStore(db);
}
export type SaveStatus = "saved" | "saving" | "error" | "stale" | "new";
export class Writer {
  private pending?: State;
  private running = false;
  status: SaveStatus;
  constructor(
    private db: Repository,
    private rev: number,
    private notify: (s: SaveStatus) => void,
  ) {
    this.status = rev ? "saved" : "new";
  }
  private set(s: SaveStatus) {
    this.status = s;
    this.notify(s);
  }
  async replace(data: State) {
    if (this.running || this.pending || this.status === "stale")
      throw new Stale();
    await this.db.write(this.rev, data);
    this.rev++;
    this.set("saved");
  }
  save(data: State) {
    this.pending = data;
    if (this.status !== "stale") void this.flush();
  }
  async flush() {
    if (this.running || !this.pending || this.status === "stale") return;
    this.running = true;
    this.set("saving");
    try {
      while (this.pending) {
        const next: State = this.pending;
        await this.db.write(this.rev, next);
        this.rev++;
        if (this.pending === next) this.pending = undefined;
      }
      this.set("saved");
    } catch (e) {
      this.set(e instanceof Stale ? "stale" : "error");
    } finally {
      this.running = false;
    }
  }
}
