import { useEffect, useRef, useState } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { useApp, Panel, Note } from "./ui";
import { offlineOwner } from "./offlineOwner";
import { native } from "./storage";
import { OwnerRecord, parseRecord, type OwnerData } from "./OwnerRecord";

export function Owner() {
  const { t, go } = useApp();
  const [record, unlock] = useState<OwnerData | null>(null);
  const [busy, wait] = useState(false),
    [error, fail] = useState(0);
  const request = useRef<AbortController | null>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const clear = () => {
      request.current?.abort();
      request.current = null;
      if (input.current) input.current.value = "";
      wait(false);
      unlock(null);
      fail(0);
    };
    const hide = () => {
      if (document.hidden) clear();
    };
    window.addEventListener("pagehide", clear);
    if (native) window.addEventListener("gradebondhu-background", clear);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", clear);
      window.removeEventListener("gradebondhu-background", clear);
      document.removeEventListener("visibilitychange", hide);
      request.current?.abort();
      request.current = null;
    };
  }, []);
  if (record)
    return (
      <OwnerRecord
        data={record}
        lock={() => {
          unlock(null);
          go("/owner");
        }}
      />
    );
  const message =
    error === 401
      ? t("Incorrect password. Try again.", "ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।")
      : error === 429
        ? t(
            "Too many attempts. Try again in a minute.",
            "অনেকবার চেষ্টা করেছেন। এক মিনিট পরে আবার চেষ্টা করুন।",
          )
        : error === 1
          ? t(
              "Connect to the internet to open your results.",
              "ফল দেখতে ইন্টারনেটে সংযোগ দিন।",
            )
          : native
            ? t(
                "Could not open this snapshot. Check your app version and available memory.",
                "ফল খুলতে পারিনি। অ্যাপের সংস্করণ ও মেমোরি যাচাই করুন।",
              )
            : t(
                "Private results are unavailable on this server.",
                "এই সার্ভারে ব্যক্তিগত ফল পাওয়া যাচ্ছে না।",
              );
  return (
    <div className="gate">
      <Panel
        title={
          <>
            <LockKeyhole />
            {t("Private calculations", "ব্যক্তিগত হিসাব")}
          </>
        }
      >
        <form
          method="post"
          action="/api/owner"
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const field = input.current;
            if (!field || request.current) return;
            const password = field.value;
            field.value = "";
            if (!native && !navigator.onLine) {
              fail(1);
              return;
            }
            if (!window.isSecureContext) {
              fail(503);
              return;
            }
            const controller = new AbortController();
            request.current = controller;
            const timeout = window.setTimeout(
              () => controller.abort(),
              native ? 90000 : 20000,
            );
            wait(true);
            fail(0);
            try {
              if (native) {
                const result = await offlineOwner(password, controller.signal);
                if (
                  request.current !== controller ||
                  document.hidden ||
                  controller.signal.aborted
                )
                  return;
                if (result.status === 200) unlock(parseRecord(result.record));
                else {
                  fail(result.status);
                  field.focus();
                }
                return;
              }
              const response = await fetch("/api/owner", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
                redirect: "error",
                mode: "same-origin",
                credentials: "omit",
                cache: "no-store",
                signal: controller.signal,
              });
              if (!response.ok) {
                if (request.current === controller) {
                  fail(response.status);
                  field.focus();
                }
                return;
              }
              const result = parseRecord(await response.json());
              if (
                request.current === controller &&
                !document.hidden &&
                !controller.signal.aborted
              )
                unlock(result);
            } catch {
              if (request.current === controller)
                fail(native || navigator.onLine ? 503 : 1);
            } finally {
              window.clearTimeout(timeout);
              if (request.current === controller) {
                request.current = null;
                wait(false);
              }
            }
          }}
        >
          <p>
            {t(
              "Enter the owner password to view your academic record.",
              "শিক্ষার ফলাফল দেখতে মালিকের পাসওয়ার্ড দিন।",
            )}
          </p>
          <label>
            {t("Owner password", "মালিকের পাসওয়ার্ড")}
            <input
              ref={input}
              name="password"
              type="password"
              required
              autoComplete="off"
              maxLength={128}
              aria-invalid={error === 401}
            />
          </label>
          {Boolean(error) && <Note error>{message}</Note>}
          <button type="submit" className="primary" disabled={busy}>
            {busy ? t("Checking…", "যাচাই হচ্ছে…") : t("Unlock", "আনলক")}
          </button>
          <Note>
            {native
              ? t(
                  "This copy works offline. Leaving the portal or switching apps locks your record.",
                  "এই কপি অফলাইনে চলে। পোর্টাল ছাড়লে বা অ্যাপ বদলালে ফল লক হবে।",
                )
              : t(
                  "Online access only. The record locks when you leave this page or switch tabs.",
                  "ইন্টারনেট সংযোগ প্রয়োজন। পাতা ছাড়লে বা ট্যাব বদলালে ফল লক হবে।",
                )}
          </Note>
        </form>
        <button className="outline" onClick={() => go("/owner")}>
          <ArrowLeft />
          {t("Back to profile", "পরিচিতিতে ফিরুন")}
        </button>
      </Panel>
    </div>
  );
}
