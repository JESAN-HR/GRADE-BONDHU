import { createRoot } from "react-dom/client";
import { infoPages } from "./info";
import { InfoLinks } from "./InfoLinks";
import { Welcome } from "./Welcome";
import { VisitWindow, hasSeenVisit } from "./VisitWindow";
import {
  useLayoutEffect,
  useState,
  useRef,
  useEffect,
  lazy,
  Suspense,
  type ComponentType,
} from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  School,
  LayoutDashboard,
  Calculator,
  GraduationCap,
  Percent,
  BookOpen,
  Library,
  ChartNoAxesCombined,
  Target,
  GitBranch,
  Repeat2,
  ClipboardList,
  Scale,
  CircleHelp,
  Palette,
  Languages,
  DatabaseBackup,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Eye,
  EyeOff,
  CloudOff,
  CheckCheck,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import { App } from "@capacitor/app";
import { SystemBars, SystemBarsStyle } from "@capacitor/core";
import { fresh, type State } from "./model";
import {
  native,
  repository,
  Writer,
  type Repository,
  type SaveStatus,
  type Snapshot,
} from "./storage";
import { Device, offline, download } from "./platform";
import { brand, Context, type T } from "./ui";
import { Semester } from "./Courses";
import "./style.css";
import "./android.css";
import { Dock, MobileDashboard } from "./AndroidUI";
const pages: Record<string, ComponentType> = {
  "/semester-gpa": Semester,
  "/batch-66-cse": lazy(() => import("./Batch66")),
  "/semesters": lazy(() => import("./Records")),
  "/appearance": lazy(() => import("./Appearance")),
};
pages["/dashboard"] = lazy(() =>
  import("./Records").then((m) => ({ default: m.Dashboard })),
);
pages["/courses"] = lazy(() =>
  import("./Records").then((m) => ({ default: m.Courses })),
);
pages["/overall"] = lazy(() =>
  import("./Calculators").then((m) => ({ default: m.Overall })),
);
pages["/marks"] = lazy(() =>
  import("./Calculators").then((m) => ({ default: m.Marks })),
);
pages["/target"] = lazy(() =>
  import("./Calculators").then((m) => ({ default: m.Target })),
);
pages["/final"] = lazy(() =>
  import("./Calculators").then((m) => ({ default: m.Final })),
);
pages["/retake"] = lazy(() =>
  import("./Scenarios").then((m) => ({ default: m.Retake })),
);
pages["/what-if"] = lazy(() =>
  import("./Scenarios").then((m) => ({ default: m.WhatIf })),
);
pages["/backup"] = lazy(() =>
  import("./Recovery").then((m) => ({ default: m.Backup })),
);
pages["/preferences"] = lazy(() =>
  import("./Recovery").then((m) => ({ default: m.Preferences })),
);
pages["/privacy"] = lazy(() =>
  import("./Recovery").then((m) => ({ default: m.Privacy })),
);
pages["/help"] = lazy(() =>
  import("./Recovery").then((m) => ({ default: m.Help })),
);
pages["/progress"] = lazy(() =>
  import("./Insights").then((m) => ({ default: m.Progress })),
);
pages["/report"] = lazy(() =>
  import("./Insights").then((m) => ({ default: m.Report })),
);
pages["/scales"] = lazy(() =>
  import("./Scales").then((m) => ({ default: m.Scales })),
);
pages["/owner"] = lazy(() =>
  import("./OwnerProfile").then((m) => ({ default: m.OwnerProfile })),
);
pages["/owner/calculation"] = lazy(() =>
  import("./Owner").then((m) => ({ default: m.Owner })),
);
const NativeInfo = lazy(() => import("./NativeInfo"));
const groups = [
  [
    "Overview",
    "সারাংশ",
    [["/dashboard", "Dashboard", "ড্যাশবোর্ড", LayoutDashboard]],
  ],
  [
    "Calculate",
    "হিসাব",
    [
      ["/semester-gpa", "Semester GPA", "সেমিস্টার জিপিএ", Calculator],
      ["/overall", "Overall CGPA", "সামগ্রিক সিজিপিএ", GraduationCap],
      ["/marks", "Marks converter", "নম্বর রূপান্তর", Percent],
    ],
  ],
  [
    "My academics",
    "পড়াশোনা",
    [
      ["/batch-66-cse", "Batch 66 Cse", "ব্যাচ ৬৬ সিএসই", School],
      ["/semesters", "My semesters", "আমার সেমিস্টার", BookOpen],
      ["/courses", "Course history", "কোর্সের ইতিহাস", Library],
      ["/progress", "Semester graph", "সেমিস্টার গ্রাফ", ChartNoAxesCombined],
    ],
  ],
  [
    "Plan",
    "পরিকল্পনা",
    [
      ["/target", "Target CGPA", "লক্ষ্য সিজিপিএ", Target],
      ["/what-if", "What-if", "সম্ভাব্য ফল", GitBranch],
      ["/retake", "Retake & improve", "মানোন্নয়ন", Repeat2],
      ["/final", "Final exam marks", "ফাইনাল পরীক্ষা", ClipboardList],
    ],
  ],
  [
    "Resources",
    "সহায়িকা",
    [
      ["/scales", "Grading scales", "গ্রেডিং স্কেল", Scale],
      ["/help", "Help & FAQ", "সাধারণ প্রশ্ন", CircleHelp],
    ],
  ],
  [
    "Settings",
    "সেটিংস",
    [
      ["/owner", "Owners Info", "Owners Info", UserRound],
      ["/appearance", "Appearance", "সাজসজ্জা", Palette],
      ["/preferences", "Language & preferences", "ভাষা ও পছন্দ", Languages],
      ["/backup", "Backup & restore", "ব্যাকআপ ও পুনরুদ্ধার", DatabaseBackup],
      ["/privacy", "Privacy & data", "গোপনীয়তা ও তথ্য", ShieldCheck],
    ],
  ],
] as const;
const labels: Record<SaveStatus, [string, string]> = {
  new: ["On this device", "এই ডিভাইসে"],
  saving: ["Saving…", "সংরক্ষণ হচ্ছে…"],
  saved: ["Saved on this device", "ডিভাইসে সংরক্ষিত"],
  error: ["Not saved", "সংরক্ষিত হয়নি"],
  stale: ["Newer data exists", "নতুন তথ্য আছে"],
};
function Portal({
  db,
  snapshot,
  initialLock,
}: {
  db?: Repository;
  snapshot: Snapshot;
  initialLock: boolean;
}) {
  const [s, set] = useState(snapshot.data),
    [status, notify] = useState<SaveStatus>(
      db ? (snapshot.rev ? "saved" : "new") : "error",
    ),
    [ready, done] = useState(false),
    [online, net] = useState(navigator.onLine),
    [lock, locked] = useState(initialLock),
    [guard, protect] = useState(initialLock),
    [busy, wait] = useState(false);
  const [writer] = useState(() =>
      db ? new Writer(db, snapshot.rev, notify) : null,
    ),
    latest = useRef(s);
  const drawer = useRef<HTMLDialogElement>(null),
    main = useRef<HTMLElement>(null),
    { pathname } = useLocation(),
    go = useNavigate(),
    p = s.prefs;
  const t: T = (a, b) => (p.lang === "en" ? a : b);
  useEffect(() => {
    if (native && pathname === "/") go("/dashboard", { replace: true });
    if (pathname === "/quick") go("/overall", { replace: true });
  }, [pathname, go]);
  const change = (d: Partial<State>) => {
    if (busy) return;
    const v = { ...latest.current, ...d };
    latest.current = v;
    set(v);
    writer?.save(v);
  };
  const prefs = (d: Partial<State["prefs"]>) =>
    change({ prefs: { ...latest.current.prefs, ...d } });
  const atomic = async (v: State) => {
    if (!writer || busy) return false;
    wait(true);
    try {
      await writer.replace(v);
      set(v);
      latest.current = v;
      return true;
    } catch {
      return false;
    } finally {
      wait(false);
    }
  };
  const secure = async () => {
    try {
      await Device.setLock({ enabled: !lock });
      locked(!lock);
      protect(false);
    } catch {
      alert(
        t(
          "Set up a device screen lock and authenticate first.",
          "ডিভাইসে লক সেট করে পরিচয় নিশ্চিত করুন।",
        ),
      );
    }
  };
  const [update, setUpdate] = useState<ServiceWorker>();
  useEffect(() => {
    offline(() => done(true), setUpdate).catch(() => done(false));
    const network = () => net(navigator.onLine);
    const unload = (e: BeforeUnloadEvent) => {
      if (writer && ["saving", "error", "stale"].includes(writer.status)) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    const flush = () => writer?.flush();
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    window.addEventListener("beforeunload", unload);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("pagehide", flush);
    };
  }, [writer]);
  useLayoutEffect(() => {
    document.documentElement.lang = p.lang;
    document.documentElement.style.fontSize = p.size + "%";
    document.documentElement.dataset.mode = p.mode;
    document.documentElement.dataset.accent = p.accent;
    document.documentElement.dataset.font = p.font;
  }, [p]);
  useEffect(() => {
    if (!native) return;
    const style =
      p.mode === "System"
        ? SystemBarsStyle.Default
        : p.mode === "Dark"
          ? SystemBarsStyle.Dark
          : SystemBarsStyle.Light;
    void SystemBars.setStyle({ style }).catch(() => {});
  }, [p.mode]);
  useEffect(() => {
    drawer.current?.close();
    main.current?.focus({ preventScroll: true });
    if (native) main.current?.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!native) return;
    const handles = [
      App.addListener("appStateChange", ({ isActive }) => {
        if (!isActive) {
          window.dispatchEvent(new Event("gradebondhu-background"));
          void writer?.flush();
          if (lock) protect(true);
        }
      }),
      App.addListener("backButton", ({ canGoBack }) => {
        const d = document.querySelector<HTMLDialogElement>("dialog[open]");
        if (d) d.close();
        else if (guard) void App.minimizeApp();
        else if (
          document.querySelector(".semester-edit") &&
          !confirm(
            t(
              "Discard unsaved semester edits?",
              "সেমিস্টারের অসংরক্ষিত পরিবর্তন বাদ দেবেন?",
            ),
          )
        )
          return;
        else if (
          writer &&
          ["saving", "stale", "error"].includes(writer.status) &&
          !confirm(t("Leave with unsaved changes?", "সংরক্ষণ না করেই যাবেন?"))
        )
          return;
        else if (canGoBack) go(-1);
        else App.minimizeApp();
      }),
    ];
    return () => handles.forEach((h) => void h.then((v) => v.remove()));
  }, [writer, lock, guard, go, p.lang]);
  const all = groups.flatMap((g) => [...g[2]]),
    entry =
      all.find(
        (e) =>
          e[0] === (pathname === "/owner/calculation" ? "/owner" : pathname),
      ) ?? groups[1][2][0],
    guide = infoPages.find(([path]) => path === pathname),
    Page =
      native && ["/", "/dashboard"].includes(pathname)
        ? MobileDashboard
        : guide
          ? NativeInfo
          : (pages[pathname] ?? Semester);
  const nav = (mobile = false) => (
    <>
      <div className="brand">
        <Link
          className="brand-link"
          to="/dashboard"
          aria-label={brand}
          title={t("Open dashboard", "ড্যাশবোর্ড খুলুন")}
          onClick={() => drawer.current?.close()}
        >
          <img src="/logo.svg" width="40" height="40" alt="" />
          <span>{brand}</span>
        </Link>
        {mobile && (
          <button
            title={t("Close menu", "বন্ধ করুন")}
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
        )}
      </div>
      <nav>
        {groups.map(([en, bn, links]) => (
          <div key={en}>
            <div className="group">{t(en, bn)}</div>
            {links.map(([url, a, b, Icon]) => (
              <NavLink
                onClick={(event) => {
                  if (
                    native &&
                    document.querySelector(".semester-edit") &&
                    url !== pathname &&
                    !confirm(
                      t(
                        "Discard unsaved semester edits?",
                        "সেমিস্টারের অসংরক্ষিত পরিবর্তন বাদ দেবেন?",
                      ),
                    )
                  )
                    event.preventDefault();
                  else drawer.current?.close();
                }}
                end={url !== "/owner"}
                key={url}
                to={url}
                aria-label={t(a, b)}
                title={t(a, b)}
              >
                <Icon />
                <span>{t(a, b)}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {!mobile && (
        <button
          className="collapse"
          title={t("Toggle sidebar", "মেনুর আকার")}
          onClick={() => prefs({ rail: !p.rail })}
        >
          {p.rail ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span>{t("Collapse", "ছোট করুন")}</span>
        </button>
      )}
    </>
  );
  const context = {
    s,
    change,
    prefs,
    t,
    go,
    online,
    ready,
    lock,
    secure,
    atomic,
  };
  if (!native && pathname === "/")
    return (
      <Context.Provider value={context}>
        <Welcome />
      </Context.Provider>
    );
  if (guard)
    return (
      <div className="center">
        <LockKeyhole />
        <h1>{brand}</h1>
        <button
          className="primary"
          onClick={() =>
            Device.auth()
              .then(() => protect(false))
              .catch(() => {})
          }
        >
          {t("Unlock", "আনলক")}
        </button>
      </div>
    );
  return (
    <Context.Provider value={context}>
      {!native && pathname !== "/privacy" && <VisitWindow />}
      <div className={"shell " + (p.rail ? "rail" : "")} inert={busy}>
        {!native && <aside>{nav()}</aside>}
        <dialog
          ref={drawer}
          aria-label={t("Menu", "মেনু")}
          onClick={(e) => {
            if (
              native
                ? e.target === e.currentTarget &&
                  e.clientY < e.currentTarget.getBoundingClientRect().top
                : e.clientX > e.currentTarget.getBoundingClientRect().right
            )
              drawer.current?.close();
          }}
        >
          {nav(true)}
        </dialog>
        <div className="workspace">
          <header>
            {native ? (
              <Link
                className="phone-logo"
                to="/dashboard"
                aria-label={brand}
                onClick={(e) => {
                  if (
                    document.querySelector(".semester-edit") &&
                    !confirm(
                      t(
                        "Discard unsaved semester edits?",
                        "সেমিস্টারের অসংরক্ষিত পরিবর্তন বাদ দেবেন?",
                      ),
                    )
                  )
                    e.preventDefault();
                  else if (pathname === "/dashboard")
                    main.current?.scrollTo(0, 0);
                }}
              >
                <img width="34" height="34" alt="" src="/logo.svg" />
                <span>{brand}</span>
              </Link>
            ) : (
              <>
                <button
                  className="menu"
                  aria-label={t("Menu", "মেনু")}
                  onClick={() => drawer.current?.showModal()}
                >
                  <Menu />
                </button>
                <b>
                  {pathname === "/report"
                    ? t("Report", "প্রতিবেদন")
                    : guide
                      ? t(guide[1], guide[2])
                      : t(entry[1], entry[2])}
                </b>
              </>
            )}
            <div className="utilities">
              {!native && (
                <small role="status">
                  {status === "saved" && <CheckCheck />}
                  {t(...labels[status])}
                </small>
              )}
              {!online && !native && (
                <CloudOff aria-label={t("Offline", "অফলাইন")} />
              )}
              <button
                onClick={() => prefs({ lang: p.lang === "en" ? "bn" : "en" })}
              >
                {t("বাংলা", "EN")}
              </button>
              <button
                title={
                  p.mask
                    ? t("Show results", "ফল দেখান")
                    : t("Hide results", "ফল লুকান")
                }
                onClick={() => prefs({ mask: !p.mask })}
              >
                {p.mask ? <EyeOff /> : <Eye />}
              </button>
              <button
                title={t("Appearance", "সাজসজ্জা")}
                onClick={() => go("/appearance")}
              >
                <Palette />
              </button>
            </div>
          </header>
          <main tabIndex={-1} ref={main}>
            {native && (
              <small
                className={
                  "mobile-save noprint " +
                  (status === "saved" || status === "new" ? "sr" : "")
                }
                role="status"
              >
                {status === "saved" && <CheckCheck />}
                {t(...labels[status])}
              </small>
            )}
            {update && (
              <div className="line noprint" role="status">
                {t(
                  "An offline update is ready. Finish unsaved edits first.",
                  "আপডেট প্রস্তুত। আগে সম্পাদনা শেষ করুন।",
                )}
                <button
                  className="outline"
                  onClick={() => {
                    if (!["new", "saved"].includes(status))
                      return alert(
                        t(
                          "Save or rescue your changes first.",
                          "আগে পরিবর্তন সংরক্ষণ করুন।",
                        ),
                      );
                    if (
                      confirm(
                        t(
                          "Reload with the update? Unsaved inputs will close.",
                          "আপডেট লোড করবেন? অসংরক্ষিত তথ্য বন্ধ হবে।",
                        ),
                      )
                    ) {
                      navigator.serviceWorker.addEventListener(
                        "controllerchange",
                        () => location.reload(),
                        { once: true },
                      );
                      update.postMessage({ type: "SKIP_WAITING" });
                    }
                  }}
                >
                  {t("Update & reload", "আপডেট করুন")}
                </button>
              </div>
            )}
            {(status === "error" || status === "stale") && (
              <div role="alert" className="error">
                {t(
                  "Unsaved changes. Export a private rescue file before reloading.",
                  "সংরক্ষণ হয়নি। রিলোডের আগে ব্যক্তিগত ফাইল নিন।",
                )}{" "}
                {t(...labels[status])}
                <button
                  onClick={() =>
                    writer && status === "error"
                      ? writer.flush()
                      : location.reload()
                  }
                >
                  {writer && status === "error"
                    ? t("Retry", "আবার চেষ্টা")
                    : t("Reload", "রিলোড")}
                </button>
                <button
                  onClick={async () => {
                    if (
                      confirm(
                        t(
                          "Export unmasked private data?",
                          "গোপন তথ্য দৃশ্যমান অবস্থায় নেবেন?",
                        ),
                      )
                    )
                      await download(
                        "rescue.json",
                        "application/json",
                        await (await import("./backup")).encode(s, ""),
                      );
                  }}
                >
                  {t("Rescue export", "উদ্ধার ফাইল")}
                </button>
              </div>
            )}
            {p.mask &&
            !guide &&
            ![
              "/privacy",
              "/preferences",
              "/appearance",
              "/help",
              "/owner",
            ].includes(pathname) ? (
              <div className="center">
                <EyeOff />
                <h2>{t("Results hidden", "ফল লুকানো আছে")}</h2>
                <button
                  className="outline"
                  onClick={() => prefs({ mask: false })}
                >
                  {t("Show results", "ফল দেখান")}
                </button>
              </div>
            ) : (
              <Suspense fallback={<p>…</p>}>
                {native ? (
                  <div
                    className="android-page"
                    data-page={pathname}
                    key={pathname}
                  >
                    <Page />
                  </div>
                ) : (
                  <Page key={pathname} />
                )}
              </Suspense>
            )}
            <footer>
              {pathname !== "/privacy" && <InfoLinks />}
              {t("Unofficial calculator", "অনানুষ্ঠানিক হিসাব")} ·{" "}
              {ready
                ? t("Ready offline", "অফলাইনে প্রস্তুত")
                : t(
                    "Offline setup not confirmed",
                    "অফলাইন প্রস্তুতি নিশ্চিত হয়নি",
                  )}{" "}
              {p.remind && (
                <button onClick={() => go("/backup")}>
                  {t("Keep a recent backup", "সাম্প্রতিক ব্যাকআপ রাখুন")}
                </button>
              )}
            </footer>
          </main>
          {native && (
            <Dock path={pathname} more={() => drawer.current?.showModal()} />
          )}
        </div>
      </div>
    </Context.Provider>
  );
}
async function boot() {
  // Resolve a fresh Dashboard bookmark before mounting the router so the
  // first dialog covers Welcome and closing it never exposes saved grades.
  if (
    !native &&
    /^\/dashboard\/?$/.test(location.pathname) &&
    !hasSeenVisit()
  ) {
    window.history.replaceState(
      window.history.state,
      "",
      "/" + location.search + location.hash,
    );
  }
  if (native) document.documentElement.classList.add("android");
  const root = createRoot(document.getElementById("root")!);
  let initialLock = false;
  if (native) {
    try {
      initialLock = (await Device.getLock()).enabled;
    } catch {
      root.render(
        <button onClick={() => location.reload()}>Retry / আবার চেষ্টা</button>,
      );
      return;
    }
  }
  try {
    const db = await repository(),
      snapshot = await db.read();
    root.render(
      <BrowserRouter>
        <Portal {...{ db, snapshot, initialLock }} />
      </BrowserRouter>,
    );
  } catch {
    root.render(
      <BrowserRouter>
        <Portal
          snapshot={{ data: fresh(), rev: 0 }}
          initialLock={initialLock}
        />
      </BrowserRouter>,
    );
  }
}
void boot();
