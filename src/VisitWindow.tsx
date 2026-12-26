import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Lightbulb, ChevronRight, Pause, Play, X } from "lucide-react";
import { useApp } from "./ui";
import "./visit-window.css";

// Leave empty until the Play listing is public.
const playUrl: string = "";
const sessionKey = "gradebondhu:visit-seen";
const facts = [
  [
    "One byte holds eight bits. That gives it 256 possible values, from 0 to 255.",
    "এক বাইটে আটটি বিট থাকে। তাই এক বাইটে ০ থেকে ২৫৫ পর্যন্ত ২৫৬টি ভিন্ন মান রাখা যায়।",
  ],
  [
    "A QR code can still work when part of it is damaged. It stores extra information that helps the scanner recover missing data.",
    "কিউআর কোডের কিছু অংশ নষ্ট হলেও সেটি পড়া যেতে পারে। কোডে থাকা বাড়তি তথ্য স্ক্যানারকে হারানো ডেটা ফিরিয়ে আনতে সাহায্য করে।",
  ],
  [
    "Your screen mixes red, green and blue light to make other colours. Turn all three up equally and you get white.",
    "স্ক্রিনে লাল, সবুজ আর নীল আলো মিশিয়ে নানা রং তৈরি হয়। তিনটি আলোই সমানভাবে সর্বোচ্চ মাত্রায় দিলে সাদা দেখা যায়।",
  ],
  [
    "DNS helps your browser find a website by looking up the IP address for its domain name.",
    "ডিএনএস ডোমেইন নাম থেকে আইপি ঠিকানা খুঁজে বের করে। এভাবেই ব্রাউজার ওয়েবসাইটে পৌঁছাতে পারে।",
  ],
  [
    "Bangla and English can share the same text file thanks to Unicode. UTF-8 is one way to store those characters as bytes.",
    "ইউনিকোডের কারণে একই টেক্সট ফাইলে বাংলা ও ইংরেজি লেখা যায়। অক্ষরগুলোকে বাইটে সংরক্ষণের একটি পদ্ধতি হলো ইউটিএফ-৮।",
  ],
  [
    "Grade Bondhu uses a service worker to save the calculator files in your browser. After setup, you can calculate grades offline.",
    "Grade Bondhu সার্ভিস ওয়ার্কার দিয়ে ব্রাউজারে ক্যালকুলেটরের ফাইল রাখে। প্রস্তুতি শেষ হলে ইন্টারনেট ছাড়াও ফল হিসাব করতে পারবেন।",
  ],
] as const;
let dismissed = false;
export function hasSeenVisit() {
  if (dismissed) return true;
  try {
    return sessionStorage.getItem(sessionKey) === "1";
  } catch {
    return false;
  }
}
function markVisit() {
  dismissed = true;
  try {
    sessionStorage.setItem(sessionKey, "1");
  } catch {
    /* Storage may be disabled. */
  }
}
export function VisitWindow({
  withTrigger = false,
}: {
  withTrigger?: boolean;
}) {
  const { t } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [visible, show] = useState(() => !hasSeenVisit());
  const [index, set] = useState(() => Math.floor(Math.random() * facts.length));
  const [paused, pause] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [notice, notify] = useState(false);
  useLayoutEffect(() => {
    if (!visible) return;
    const d = dialog.current!;
    if (!d.open) d.showModal();
  }, [visible]);
  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setTimeout(
      () => set((index + 1) % facts.length),
      10000,
    );
    return () => window.clearTimeout(timer);
  }, [index, visible, paused]);
  const openFacts = withTrigger && (
    <button
      ref={trigger}
      type="button"
      aria-haspopup="dialog"
      aria-label={t("Do you know?", "আপনি কি জানেন?")}
      onClick={() => {
        pause(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        notify(false);
        show(true);
      }}
    >
      <Lightbulb />
      <span>{t("Do you know?", "আপনি কি জানেন?")}</span>
    </button>
  );
  if (!visible) return openFacts;
  const close = () => {
    markVisit();
    show(false);
    if (withTrigger) {
      trigger.current?.focus();
      return;
    }
    document.querySelector("main")?.focus({ preventScroll: true });
  };
  const play = (
    <>
      <svg
        aria-hidden="true"
        width="26"
        height="28"
        viewBox="0 0 28 30"
        fill="currentColor"
      >
        <path d="M2 2.6v24.8L14.4 15zM3.3 1.4 16 14l3.8-3.8L5.2 1.6q-1-.6-1.9-.2ZM3.3 28.6 16 16l3.8 3.8-14.6 8.6q-1 .6-1.9.2ZM17.2 15l4-4 4.3 2.5q2.3 1.5 0 3L21.2 19z" />
      </svg>
      <span>
        <small>
          {playUrl
            ? t("Install our Android app on", "অ্যান্ড্রয়েড অ্যাপটি ইনস্টল করুন")
            : t("Our Android app is coming to", "আমাদের অ্যান্ড্রয়েড অ্যাপ আসছে")}
        </small>
        <strong>Google Play</strong>
      </span>
      <ChevronRight aria-hidden="true" />
    </>
  );
  return (
    <>
      {openFacts}
      <dialog
        className="visit-window"
        ref={dialog}
        onClose={close}
        aria-labelledby="visit-title"
      >
        <div className="visit-top">
          <span>
            <Lightbulb aria-hidden="true" />
          </span>
          <h2 id="visit-title">{t("Do you know?", "আপনি কি জানেন?")}</h2>
          <button
            type="button"
            aria-label={t("Close", "বন্ধ করুন")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p className="visit-fact" aria-live={paused ? "polite" : "off"}>
          {t(facts[index][0], facts[index][1])}
        </p>
        <div className="visit-controls">
          <div aria-hidden="true">
            {facts.map((_, i) => (
              <i key={i} className={i === index ? "current" : ""} />
            ))}
          </div>
          <button
            type="button"
            aria-label={
              paused
                ? t("Resume facts", "আবার চালু করুন")
                : t("Pause facts", "বদলানো থামান")
            }
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button type="button" onClick={() => set((index + 1) % facts.length)}>
            {t("Next fact", "পরের তথ্য")} <ChevronRight />
          </button>
        </div>
        {playUrl ? (
          <a
            className="play-link"
            href={playUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {play}
          </a>
        ) : (
          <button
            type="button"
            className="play-link"
            aria-expanded={notice}
            onClick={() => notify(!notice)}
          >
            {play}
          </button>
        )}
        {notice && (
          <p className="store-note" role="status">
            {t(
              "The install link will appear here after release. You can use Grade Bondhu on the web today.",
              "প্রকাশের পর এখানে ইনস্টল করার লিংক পাবেন। এখনই ওয়েবে Grade Bondhu ব্যবহার করতে পারবেন।",
            )}
          </p>
        )}
        <button
          type="button"
          className="outline visit-ok"
          onClick={() => dialog.current?.close()}
        >
          {t("OK, thanks for the info", "ঠিক আছে, তথ্যের জন্য ধন্যবাদ")}
        </button>
      </dialog>
    </>
  );
}
