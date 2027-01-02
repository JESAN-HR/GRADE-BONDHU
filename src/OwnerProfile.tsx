import { useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowUpRight,
  Braces,
  CalendarDays,
  CodeXml,
  Database,
  Globe2,
  GraduationCap,
  Link2,
  LockKeyhole,
  Network,
  Settings2,
  Trophy,
  University,
  UserRound,
  Users,
} from "lucide-react";
import { Note, Panel, Select, useApp } from "./ui";
import { modes, type Prefs } from "./model";
import { Device } from "./platform";
import { native } from "./storage";
import { portfolio } from "./info";
import "./owner-profile.css";

const name = "MD Habibur Rahman Jesan";

// Only public destinations. Private contact fields are deliberately absent.
const profiles = [
  ["Portfolio", portfolio, Globe2],
  ["GitHub", "https://github.com/JESAN-HR", CodeXml],
  ["LinkedIn", "https://www.linkedin.com/in/jesan123/", Network],
  ["Facebook", "https://www.facebook.com/JesanHR", Users],
  ["Kaggle", "https://www.kaggle.com/hrjesan545", Database],
  ["LeetCode", "https://leetcode.com/u/hr545/", Braces],
  ["Codeforces", "https://codeforces.com/profile/alpha545", Trophy],
  [
    "Google Scholar",
    "https://scholar.google.com/citations?user=LiG-uCYAAAAJ&hl=en",
    GraduationCap,
  ],
] as const;

function ProfileLink({
  item,
  compact = false,
}: {
  item: (typeof profiles)[number];
  compact?: boolean;
}) {
  const { t } = useApp();
  const [label, url, Icon] = item;
  const title = label === "Portfolio" ? t("Portfolio", "পোর্টফোলিও") : label;
  return (
    <a
      className={compact ? "profile-shortcut" : "profile-destination"}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
      onClick={(event) => {
        if (!native) return;
        event.preventDefault();
        void Device.open({ url }).catch(() =>
          alert(t("Could not open the browser.", "ব্রাউজার খোলা যায়নি।")),
        );
      }}
    >
      <Icon aria-hidden="true" />
      <strong>{title}</strong>
      <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

function ProfileSettings() {
  const {
    s: { prefs: p },
    prefs,
    t,
  } = useApp();
  return (
    <Panel title={t("Preferences", "পছন্দ")}>
      <Note>
        {t(
          "These settings apply throughout Grade Bondhu on this device.",
          "এই ডিভাইসে পুরো Grade Bondhu অ্যাপে এই পছন্দগুলো প্রযোজ্য হবে।",
        )}
      </Note>
      <div className="grid2">
        <Select
          label={t("Language", "ভাষা")}
          value={p.lang}
          options={[
            ["en", "English"],
            ["bn", "বাংলা"],
          ]}
          set={(lang) => prefs({ lang: lang as Prefs["lang"] })}
        />
        <Select
          label={t("Theme mode", "থিম মোড")}
          value={p.mode}
          options={modes.map(
            (mode, i) =>
              [
                mode,
                t(mode, ["হালকা", "গাঢ়", "আংশিক গাঢ়", "সিস্টেম"][i]),
              ] as const,
          )}
          set={(mode) => prefs({ mode: mode as Prefs["mode"] })}
        />
      </div>
      <label>
        {t("Text size", "লেখার আকার")} · {p.size}%
        <input
          type="range"
          min="90"
          max="150"
          step="5"
          value={p.size}
          onChange={(e) => prefs({ size: Number(e.target.value) })}
        />
      </label>
    </Panel>
  );
}

function Education() {
  const { t } = useApp();
  const schools = [
    {
      image: "/diu.png",
      name: t(
        "Daffodil International University",
        "ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি",
      ),
      dates: t("Spring 2024 – 2027 (expected)", "স্প্রিং ২০২৪ – ২০২৭ (সম্ভাব্য)"),
      course: t(
        "B.Sc. in Computer Science and Engineering",
        "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিংয়ে বিএসসি",
      ),
      detail: t("Enrolled in January 2024", "ভর্তি জানুয়ারি ২০২৪"),
    },
    {
      image: "/gsc.png",
      name: t(
        "Govt. Science College, Tejgaon, Dhaka",
        "সরকারি বিজ্ঞান কলেজ, তেজগাঁও, ঢাকা",
      ),
      dates: t("July 2020 – July 2022", "জুলাই ২০২০ – জুলাই ২০২২"),
      course: t(
        "Higher Secondary Certificate (HSC)",
        "উচ্চমাধ্যমিক সার্টিফিকেট (এইচএসসি)",
      ),
      detail: t(
        "Science · GPA 5.00 out of 5.00",
        "বিজ্ঞান বিভাগ · জিপিএ ৫.০০ এর মধ্যে ৫.০০",
      ),
    },
    {
      image: "/mubc.jpg",
      name: t(
        "Monipur High School & College (MUBC), Dhaka",
        "মনিপুর উচ্চ বিদ্যালয় ও কলেজ (এমইউবিসি), ঢাকা",
      ),
      dates: t("January 2010 – December 2020", "জানুয়ারি ২০১০ – ডিসেম্বর ২০২০"),
      course: t(
        "Secondary School Certificate (SSC)",
        "মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি)",
      ),
      detail: t(
        "Science · GPA 5.00 out of 5.00",
        "বিজ্ঞান বিভাগ · জিপিএ ৫.০০ এর মধ্যে ৫.০০",
      ),
    },
  ];
  return (
    <Panel title={t("Academic background", "শিক্ষাজীবন")}>
      {schools.map((s) => (
        <article key={s.image} className="profile-school">
          <img width="78" height="78" src={s.image} alt="" />
          <div>
            <small>{s.dates}</small>
            <h3>{s.name}</h3>
            <p>{s.course}</p>
            <strong>{s.detail}</strong>
          </div>
        </article>
      ))}
    </Panel>
  );
}

export function OwnerProfile() {
  const { t, go } = useApp();
  const [tab, show] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = [
    [t("Personal", "ব্যক্তিগত"), UserRound],
    [t("Academic", "শিক্ষা"), GraduationCap],
    [t("Links", "লিংক"), Link2],
    [t("Preferences", "পছন্দ"), Settings2],
  ] as const;
  function choose(i: number) {
    show(i);
    buttons.current[i]?.focus();
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = tabs.length - 1;
    const next: Record<string, number> = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + last) % tabs.length,
      Home: 0,
      End: last,
    };
    if (event.key in next) {
      event.preventDefault();
      choose(next[event.key]);
    }
  }
  const university = t(
    "Daffodil International University",
    "ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি",
  );
  const degree = t(
    "B.Sc. in Computer Science and Engineering",
    "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিংয়ে বিএসসি",
  );
  const interests = [
    t("Machine learning", "মেশিন লার্নিং"),
    t("Computer vision", "কম্পিউটার ভিশন"),
    t("Medical imaging", "মেডিকেল ইমেজিং"),
    t("Deep learning", "ডিপ লার্নিং"),
    t("Artificial intelligence", "কৃত্রিম বুদ্ধিমত্তা"),
    t("Image processing", "ইমেজ প্রসেসিং"),
    t("Data science", "ডেটা সায়েন্স"),
  ];
  return (
    <section
      className="owner-profile"
      aria-label={t("Owner profile", "মালিকের পরিচিতি")}
    >
      <div className="panel profile-top">
        <div className="profile-cover">
          <svg
            className="profile-wave"
            viewBox="0 0 1200 110"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="white"
              opacity=".10"
              d="M0 55 C300 124 565 -6 859 50 S1150 80 1200 65 V110 H0Z"
            />
            <path
              fill="white"
              opacity=".06"
              d="M0 85 Q210 104 521 66 T984 68 T1200 57 V110 H0Z"
            />
          </svg>
          <img src="/owner-portrait.jpg" width="120" height="120" alt={name} />
          <div className="profile-name">
            <h1>{name}</h1>
            <p>
              {t(
                "Computer Science and Engineering student",
                "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিংয়ের শিক্ষার্থী",
              )}
            </p>
          </div>
        </div>
        <div
          className="profile-tabs"
          role="tablist"
          aria-label={t("Profile sections", "প্রোফাইলের বিভাগ")}
        >
          {tabs.map(([label, Icon], i) => (
            <button
              key={i}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              role="tab"
              id={"owner-tab-" + i}
              aria-selected={i === tab}
              aria-controls={"owner-section-" + i}
              tabIndex={i === tab ? 0 : -1}
              onKeyDown={(e) => navigate(e, i)}
              onClick={() => show(i)}
            >
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="profile-layout">
        <div className="profile-summary">
          <div className="panel profile-stats">
            <div>
              <strong>{t("66", "৬৬")}</strong>
              <small>{t("Batch", "ব্যাচ")}</small>
            </div>
            <div>
              <strong>{t("2027", "২০২৭")}</strong>
              <small>{t("Expected graduation", "সম্ভাব্য স্নাতকবর্ষ")}</small>
            </div>
          </div>
          <Panel title={t("About", "পরিচিতি")}>
            <ul className="profile-facts">
              <li>
                <University aria-hidden="true" />
                {university}
              </li>
              <li>
                <GraduationCap aria-hidden="true" />
                {degree}
              </li>
              <li>
                <CalendarDays aria-hidden="true" />
                {t("Enrolled in January 2024", "ভর্তি জানুয়ারি ২০২৪")}
              </li>
            </ul>
            <div className="profile-shortcuts">
              {profiles.slice(0, 2).map((item) => (
                <ProfileLink key={item[0]} item={item} compact />
              ))}
            </div>
          </Panel>
        </div>
        <div className="profile-content">
          {tabs.map((_, i) => (
            <div
              key={i}
              role="tabpanel"
              id={"owner-section-" + i}
              aria-labelledby={"owner-tab-" + i}
              hidden={tab !== i}
              tabIndex={0}
            >
              {tab === i &&
                [
                  <Panel key="personal" title={t("About me", "আমার সম্পর্কে")}>
                    <div className="profile-copy">
                      <p>
                        {t(
                          "I’m Jesan, a Computer Science and Engineering undergraduate at Daffodil International University. I build tools for students and study how machine learning can help us interpret medical images.",
                          "আমি জেসান। ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটিতে কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং পড়ছি। শিক্ষার্থীদের জন্য সফটওয়্যার তৈরি করি। পাশাপাশি চিকিৎসার কাজে ব্যবহৃত ছবি বিশ্লেষণে মেশিন লার্নিং কীভাবে সাহায্য করতে পারে, তা নিয়ে কাজ করছি।",
                        )}
                      </p>
                    </div>
                    <div className="profile-topics">
                      <h3>{t("Fields of interest", "আগ্রহের বিষয়")}</h3>
                      <ul>
                        {interests.map((label) => (
                          <li key={label}>{label}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="profile-actions">
                      <button className="outline" onClick={() => choose(2)}>
                        <Link2 />
                        {t("View all links", "সব লিংক দেখুন")}
                      </button>
                    </div>
                  </Panel>,
                  <Education key="academic" />,
                  <Panel key="links" title={t("Links", "লিংক")}>
                    <Note>
                      {t(
                        "These profiles open in your browser and need an internet connection.",
                        "এই প্রোফাইলগুলো ব্রাউজারে খুলবে। ইন্টারনেট সংযোগ প্রয়োজন।",
                      )}
                    </Note>
                    <div className="profile-grid">
                      {profiles.map((item) => (
                        <ProfileLink key={item[0]} item={item} />
                      ))}
                    </div>
                  </Panel>,
                  <ProfileSettings key="preferences" />,
                ][i]}
            </div>
          ))}
        </div>
      </div>
      <div className="profile-portal">
        <button className="outline" onClick={() => go("/owner/calculation")}>
          <LockKeyhole aria-hidden="true" />
          {t("Private portal", "ব্যক্তিগত পোর্টাল")}
        </button>
        {native && (
          <small>
            {t(
              "Encrypted on this device · Works offline",
              "ডিভাইসে এনক্রিপ্ট করা · অফলাইনে চলে",
            )}
          </small>
        )}
      </div>
    </section>
  );
}
