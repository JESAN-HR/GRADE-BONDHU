import { ArrowRight, Languages } from "lucide-react";
import { Link } from "react-router-dom";
import { brand, useApp } from "./ui";
import { VisitWindow } from "./VisitWindow";
import { InfoLinks } from "./InfoLinks";
import "./welcome.css";

export function Welcome() {
  const { t, prefs, s, ready } = useApp();
  return (
    <div className="welcome">
      <div className="welcome-top">
        <Link
          to="/dashboard"
          className="welcome-brand"
          title={t("Open dashboard", "ড্যাশবোর্ড খুলুন")}
        >
          <img src="/logo.svg" alt="" width="42" height="42" />
          {brand}
        </Link>
        <div className="welcome-tools">
          <VisitWindow withTrigger />
          <button
            className="welcome-language"
            onClick={() => prefs({ lang: s.prefs.lang === "en" ? "bn" : "en" })}
          >
            <Languages aria-hidden="true" />
            {t("বাংলা", "EN")}
          </button>
        </div>
      </div>
      <main className="welcome-main" tabIndex={-1}>
        <div className="welcome-copy">
          <h1>
            <span className="welcome-title">{t("Welcome!", "স্বাগতম!")}</span>{" "}
            <span className="welcome-line">
              {t("Let’s start calculating your", "চলুন হিসাব করি আপনার")}
            </span>{" "}
            <span className="welcome-bangla" lang="bn">
              আমলনামা!
              <svg
                viewBox="0 0 320 23"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M4 17Q116 -4 312 10Q213 10 131 21"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
          </h1>
          <Link className="welcome-start" to="/dashboard">
            {t("Let’s go", "চলুন শুরু করি")} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <img
          className="welcome-art"
          src="/welcome.svg"
          alt=""
          width="510"
          height="450"
        />
      </main>
      <footer>
        <span className="welcome-status">
          {ready
            ? t("Ready offline", "অফলাইনে প্রস্তুত")
            : t("Grade Bondhu for web", "গ্রেড বন্ধু ওয়েব")}
        </span>
        <InfoLinks />
      </footer>
    </div>
  );
}
