import { InfoLinks } from "./InfoLinks";
import { useState } from "react";
import { fresh, zero, type State } from "./model";
import { Check, Field, Panel, Note, useApp, Select } from "./ui";
import { encode, decode, maxSize, merge } from "./backup";
import { download } from "./platform";
import { native } from "./storage";
import { num } from "./engine";
export function Backup() {
  const { s, t, atomic, prefs } = useApp(),
    [password, key] = useState(""),
    [msg, say] = useState(""),
    [file, preview] = useState<Awaited<ReturnType<typeof decode>>>(),
    [replace, swap] = useState(false),
    [working, busy] = useState(false);
  async function save() {
    if (
      working ||
      !confirm(
        password
          ? t(
              "This backup contains all private results. Losing the passphrase makes recovery impossible. Continue?",
              "সব ব্যক্তিগত ফল থাকবে। পাসফ্রেজ হারালে পুনরুদ্ধার অসম্ভব। চালিয়ে যাবেন?",
            )
          : t(
              "Export ALL private data unprotected, including unmasked results?",
              "সব ব্যক্তিগত তথ্য ও ফল সুরক্ষা ছাড়া নেবেন?",
            ),
      )
    )
      return;
    busy(true);
    try {
      await download(
        "Grade Bondhu-" + new Date().toISOString().slice(0, 10) + ".json",
        "application/json",
        await encode(s, password),
      );
      say(
        t(
          "Check the saved file in your chosen location.",
          "নির্বাচিত স্থানে ফাইল দেখুন।",
        ),
      );
      key("");
    } catch {
      say(t("Export failed or cancelled.", "রপ্তানি হয়নি বা বাতিল হয়েছে।"));
    } finally {
      busy(false);
    }
  }
  async function read(f: File) {
    busy(true);
    preview(undefined);
    say("");
    try {
      if (f.size > maxSize) throw Error();
      const v = await decode(await f.text(), password);
      preview(v);
      key("");
    } catch {
      say(
        t(
          "Cannot open. Check password, version, integrity and size (16 MiB). No changes made.",
          "খোলা যায়নি। পাসফ্রেজ, সংস্করণ, অখণ্ডতা ও আকার (১৬ MiB) দেখুন। কিছু বদলায়নি।",
        ),
      );
    } finally {
      busy(false);
    }
  }
  const conflicts =
    file?.data.terms.filter((a) => s.terms.some((x) => x.id === a.id)).length ??
    0;
  const restore = async () => {
    if (
      !file ||
      !confirm(
        replace
          ? t(
              "Replace ALL records, scenarios, draft and preferences? Export a backup first.",
              "সব রেকর্ড, পরিকল্পনা, খসড়া ও পছন্দ বদলাবেন? আগে ব্যাকআপ নিন।",
            )
          : t(
              "Import new IDs only? Old backups can restore deleted results.",
              "শুধু নতুন আইডি আনবেন? পুরোনো ব্যাকআপে মুছে ফেলা ফল ফিরতে পারে।",
            ),
      )
    )
      return;
    try {
      const data = replace ? file.data : merge(s, file.data);
      const next: State = {
        ...data,
        prefs: { ...data.prefs, mask: s.prefs.mask },
      };
      if (!(await atomic(next))) throw Error();
      preview(undefined);
      say(t("Restore complete", "পুনরুদ্ধার সম্পন্ন"));
    } catch {
      say(
        t(
          "Restore refused. Check scale, duplicates, storage or other open tabs. Original data retained.",
          "পুনরুদ্ধার হয়নি। স্কেল, সদৃশ তথ্য, স্টোরেজ ও খোলা ট্যাব দেখুন। মূল তথ্য আছে।",
        ),
      );
    }
  };
  return (
    <div className="stack">
      <Panel title={t("Portable backup", "বহনযোগ্য ব্যাকআপ")}>
        <Note>
          {t(
            "Includes records, draft, scales, settings and scenarios. Keep a copy off this device. An empty password exports readable JSON. A lost passphrase cannot be recovered.",
            "রেকর্ড, খসড়া, স্কেল, সেটিংস ও পরিকল্পনাসহ কপি অন্যত্র রাখুন। পাসফ্রেজ খালি রাখলে ফাইল সবার পাঠযোগ্য হবে। হারানো পাসফ্রেজ ফেরানো যাবে না।",
          )}
        </Note>
        <Field
          type="password"
          autoComplete="off"
          label={t(
            "Passphrase for export or import",
            "আমদানি বা রপ্তানির পাসফ্রেজ",
          )}
          value={password}
          set={key}
        />
        <button className="primary" disabled={working} onClick={save}>
          {password
            ? t("Export encrypted backup", "এনক্রিপ্ট করা ব্যাকআপ")
            : t("Export plain backup", "খোলা ব্যাকআপ নিন")}
        </button>
        <Check
          value={s.prefs.remind}
          set={(remind) => prefs({ remind })}
          label={t(
            "Show a local backup reminder",
            "স্থানীয় ব্যাকআপের স্মরণিকা দেখান",
          )}
        />
      </Panel>
      <Panel title={t("Restore", "পুনরুদ্ধার")}>
        <label>
          {t(
            "Enter passphrase above first, then select JSON",
            "আগে উপরে পাসফ্রেজ লিখে JSON বাছুন",
          )}
          <input
            type="file"
            disabled={working}
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void read(f);
              e.target.value = "";
            }}
          />
        </label>
        <p role="status">{working ? "…" : msg}</p>
        {file && (
          <>
            <p>
              {new Date(file.date).toLocaleString()} · {file.data.terms.length}{" "}
              {t("semesters", "সেমিস্টার")} · {file.data.scenarios.length}{" "}
              {t("scenarios", "পরিকল্পনা")} · {conflicts}{" "}
              {t("matching semester IDs", "মিলে যাওয়া সেমিস্টার আইডি")}
            </p>
            <Select
              label={t("Restore method", "পদ্ধতি")}
              value={replace ? "replace" : "merge"}
              set={(v) => swap(v === "replace")}
              options={[
                ["merge", t("Merge", "একত্র করুন")],
                ["replace", t("Replace", "বদলান")],
              ]}
            />
            <Note>
              {replace
                ? t(
                    "Replaces all local content except masking and device lock. Export above before continuing.",
                    "আড়াল ও ডিভাইস লক ছাড়া সব বদলাবে। আগে উপরের ব্যাকআপ নিন।",
                  )
                : t(
                    "Keeps local IDs, settings, opening balance and draft. Adds missing terms, scales and scenarios. Check order and starting credits.",
                    "স্থানীয় আইডি, পছন্দ, আগের হিসাব ও খসড়া থাকবে। নতুন সেমিস্টার, স্কেল ও পরিকল্পনা যোগ হবে। ক্রম ও আগের ক্রেডিট মিলিয়ে নিন।",
                  )}
            </Note>
            <button className="primary" onClick={restore}>
              {t("Confirm restore", "পুনরুদ্ধার নিশ্চিত করুন")}
            </button>
          </>
        )}
      </Panel>
    </div>
  );
}
export function Preferences() {
  const {
      s: { prefs: p },
      prefs,
      t,
      ready,
      online,
    } = useApp(),
    [degree, set] = useState(p.degree);
  return (
    <Panel title={t("Language & preferences", "ভাষা ও পছন্দ")}>
      <Select
        label={t("Language", "ভাষা")}
        value={p.lang}
        set={(v) => prefs({ lang: v === "en" ? "en" : "bn" })}
        options={[
          ["en", "English"],
          ["bn", "বাংলা"],
        ]}
      />
      <Field
        label={t("Optional nickname", "ডাকনাম (ঐচ্ছিক)")}
        value={p.nickname}
        set={(nickname) => prefs({ nickname })}
      />
      <Field
        decimal
        label={t(
          "Optional degree credits required",
          "ডিগ্রির প্রয়োজনীয় ক্রেডিট (ঐচ্ছিক)",
        )}
        value={degree}
        set={(v) => {
          set(v);
          if (!v || num(v, 999999, true)) prefs({ degree: v });
        }}
      />
      {degree !== p.degree && (
        <Note error>
          {t("Enter a positive credit requirement.", "ধনাত্মক ক্রেডিট দিন।")}
        </Note>
      )}
      <p>
        {online ? t("Online", "অনলাইন") : t("Offline", "অফলাইন")} ·{" "}
        {ready
          ? t("Ready offline", "অফলাইনে প্রস্তুত")
          : t("Offline setup not confirmed", "অফলাইন প্রস্তুতি নিশ্চিত নয়")}
      </p>
      {!native && (
        <Note>
          {t(
            "On HTTPS or localhost, finish the first load online. Use Install or Add to Home Screen from your browser menu. Close all tabs after saving to activate updates.",
            "HTTPS বা লোকালহোস্টে প্রথমবার অনলাইনে লোড শেষ করুন। ব্রাউজার মেনু থেকে ইনস্টল বা হোম স্ক্রিনে যোগ করুন। আপডেটের জন্য সংরক্ষণ করে সব ট্যাব বন্ধ করুন।",
          )}
        </Note>
      )}
    </Panel>
  );
}
export function Privacy() {
  const { t, s, atomic, lock, secure, prefs } = useApp(),
    [message, say] = useState("");
  return (
    <Panel title={t("Privacy & data", "গোপনীয়তা ও তথ্য")}>
      <InfoLinks />
      <p>
        {t(
          "Grade Bondhu works without accounts, ads or analytics. Your calculations, preferences, drafts and saved grades stay on this device. A website host may receive request metadata such as IP address. External sites have their own policies.",
          "Grade Bondhu-তে অ্যাকাউন্ট, বিজ্ঞাপন বা অ্যানালিটিক্স নেই। আপনার হিসাব, পছন্দ, খসড়া ও সংরক্ষিত ফল এই ডিভাইসেই থাকে। হোস্ট আইপি ঠিকানার মতো অনুরোধের তথ্য পেতে পারে। বাইরের সাইটে নিজস্ব নীতি প্রযোজ্য।",
        )}
      </p>
      <p>
        {t(
          "Owners Info has a public profile and a separate private web portal. Unlock sends the password to the site’s server to decrypt the owner’s record. The app keeps that record in memory until locked and excludes it from local backups.",
          "Owners Info-তে সবার জন্য পরিচিতি ও আলাদা ব্যক্তিগত ওয়েব পোর্টাল আছে। আনলক করলে মালিকের এনক্রিপ্ট করা ফল খুলতে পাসওয়ার্ড সার্ভারে পাঠানো হয়। ফল লক করা পর্যন্ত মেমোরিতে থাকে এবং স্থানীয় ব্যাকআপে যায় না।",
        )}
      </p>
      <p>
        {t(
          "Browsers, devices and installations have separate data. Clearing data, private browsing, eviction, uninstalling or device loss can remove it. Back up regularly. Only export to trusted locations. Reports expose your results.",
          "ব্রাউজার, ডিভাইস ও ইনস্টলেশনের তথ্য আলাদা। ডেটা মোছা, গোপন ব্রাউজিং, স্টোরেজ পরিষ্কার, আনইনস্টল বা ডিভাইস হারালে তথ্য হারাতে পারেন। নিয়মিত নিরাপদ স্থানে ব্যাকআপ নিন। প্রতিবেদনে ফল দেখা যায়।",
        )}
      </p>
      <Check
        label={t("Hide results", "ফল লুকান")}
        value={s.prefs.mask}
        set={(mask) => prefs({ mask })}
      />
      <Note>
        {native
          ? t(
              "Device authentication gates the app, without encrypting the database. Device lockout may require clearing data and restoring a backup.",
              "ডিভাইস লক অ্যাপ খোলা নিয়ন্ত্রণ করে। ডেটাবেস এনক্রিপ্ট হয় না। লক খুলতে না পারলে তথ্য মুছে ব্যাকআপ ফেরাতে হতে পারে।",
            )
          : t(
              "Web masking only hides the screen. Device authentication is unavailable here. Protect your browser profile.",
              "ওয়েবে শুধু পর্দার তথ্য আড়াল হয়। এখানে ডিভাইস লক নেই। ব্রাউজার প্রোফাইল সুরক্ষিত রাখুন।",
            )}
      </Note>
      {native && (
        <button className="outline" onClick={secure}>
          {lock
            ? t("Disable device lock", "লক বন্ধ")
            : t("Enable device lock", "লক চালু")}
        </button>
      )}
      <button
        className="error outline"
        onClick={async () => {
          if (
            confirm(
              t(
                "Erase ALL semesters, draft, scenarios, custom scales and preferences? External backups remain. This cannot be undone.",
                "সব সেমিস্টার, খসড়া, পরিকল্পনা, স্কেল ও পছন্দ মুছবেন? বাইরের ব্যাকআপ থাকবে। ফিরিয়ে আনা যাবে না।",
              ),
            )
          ) {
            if (await atomic({ ...fresh(), balance: zero }))
              location.replace("/semester-gpa");
            else
              say(
                t(
                  "Erase failed. Reload and retry.",
                  "মোছা যায়নি। রিলোড করে চেষ্টা করুন।",
                ),
              );
          }
        }}
      >
        {t("Erase all local data", "স্থানীয় সব তথ্য মুছুন")}
      </button>
      <p role="status">{message}</p>
    </Panel>
  );
}
export function Help() {
  const { t } = useApp();
  return (
    <Panel title={t("Help & FAQ", "সাধারণ প্রশ্ন")}>
      {[
        [
          t("SGPA or CGPA?", "এসজিপিএ নাকি সিজিপিএ?"),
          t(
            "SGPA measures one semester. CGPA divides applicable quality points across terms by counted credits after repeat rules. Do not average term GPAs.",
            "এসজিপিএ এক সেমিস্টারের। সিজিপিএতে পুনরাবৃত্তির নিয়মের পর মোট কোয়ালিটি পয়েন্টকে গণনায় থাকা ক্রেডিট দিয়ে ভাগ করা হয়।",
          ),
        ],
        [
          t("What counts?", "কোনটি গণ্য?"),
          t(
            "Multiply credits by points. By default F counts at zero and earns no credits. W and I are excluded. A blank is pending.",
            "ক্রেডিট ও পয়েন্ট গুণ করুন। সাধারণত F শূন্য ধরে গণনা হয়, ক্রেডিট অর্জিত হয় না। W ও I বাদ। ফাঁকা মানে অপেক্ষমান।",
          ),
        ],
        [
          t("Repeating a course?", "আবার কোর্স নিচ্ছেন?"),
          t(
            "Link the previous attempt. Confirm best, latest, capped or all with your department. Verify the session and scale using your own handbook.",
            "আগের প্রচেষ্টা যুক্ত করুন। বিভাগ ও হ্যান্ডবুক থেকে সেরা, সর্বশেষ, সীমা বা সব প্রচেষ্টার নিয়ম, সেশন ও স্কেল মিলিয়ে নিন।",
          ),
        ],
        [
          t("Quick estimate", "দ্রুত হিসাব"),
          t(
            "Use exact previous quality points if possible. Rounded inputs may differ from your transcript.",
            "সম্ভব হলে আগের নির্ভুল কোয়ালিটি পয়েন্ট দিন। রাউন্ড করা মানে অমিল হতে পারে।",
          ),
        ],
        [
          t("Moving devices?", "ডিভাইস বদলাচ্ছেন?"),
          t(
            "Local records can disappear after clearing or uninstalling. Export JSON, keep the password separate, then enter it before selecting the file on the new device. Preview and confirm merge or replace.",
            "ডেটা মুছলে বা আনইনস্টল করলে তথ্য হারাতে পারেন। JSON নিন এবং পাসফ্রেজ আলাদা রাখুন। নতুন ডিভাইসে আগে পাসফ্রেজ দিয়ে ফাইল বাছুন। দেখে একত্র বা বদল নিশ্চিত করুন।",
          ),
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </Panel>
  );
}
