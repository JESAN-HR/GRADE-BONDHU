import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Trash2,
  GraduationCap,
} from "lucide-react";
import { article } from "./infoContent.ts";
import { infoUrl, portfolio, type InfoPath } from "./info.ts";

export function InfoArticle({
  path,
  bn,
  embedded = false,
}: {
  path: InfoPath;
  bn: boolean;
  embedded?: boolean;
}) {
  const t = (en: string, bangla: string) => (bn ? bangla : en);
  const { title, intro, sections } = article(path, bn);
  const policy = path === "/privacy-policy",
    about = path === "/about";
  const Icon = policy ? ShieldCheck : about ? GraduationCap : Trash2;
  return (
    <article className="gb-info">
      <div className="gb-lead">
        <div>
          <div className="gb-kicker">
            <Icon size={18} />
            {about
              ? t("Student tools", "শিক্ষার্থীদের জন্য")
              : policy
                ? t("Updated 26 December 2026", "হালনাগাদ ২৬ ডিসেম্বর ২০২৬")
                : t("Device storage", "ডিভাইস স্টোরেজ")}
          </div>
          <h1>{title}</h1>
          <p>{intro}</p>
          <a
            className="gb-action"
            href={
              about
                ? "/semester-gpa"
                : policy
                  ? infoUrl("/delete-data", bn)
                  : "/privacy"
            }
          >
            {about
              ? t("Open calculator", "ক্যালকুলেটর খুলুন")
              : policy
                ? t("How to delete your data", "তথ্য মোছার নিয়ম")
                : embedded
                  ? t("Open Privacy & data", "গোপনীয়তা ও তথ্য খুলুন")
                  : t(
                      "Open web privacy settings",
                      "ওয়েবের গোপনীয়তা সেটিংস খুলুন",
                    )}{" "}
            <ArrowRight size={18} />
          </a>
        </div>
        {!embedded && (
          <div className="gb-art" aria-hidden="true">
            <Icon size={128} strokeWidth={1.15} />
          </div>
        )}
      </div>
      <div className="gb-reading">
        {!embedded && (
          <div className="gb-contents">
            <b>{t("On this page", "এই পাতায়")}</b>
            {sections.map(([heading], i) => (
              <a key={heading} href={"#section-" + (i + 1)}>
                {heading}
              </a>
            ))}
            <a href="#contact">{t("Contact", "যোগাযোগ")}</a>
          </div>
        )}
        <div className="gb-copy">
          {sections.map(([heading, body], i) => (
            <section key={heading} id={"section-" + (i + 1)}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
          <section id="contact">
            <h2>{t("Contact the developer", "ডেভেলপারের সঙ্গে যোগাযোগ")}</h2>
            <p>
              {t(
                "For help or privacy questions, use the contact section on MD Habibur Rahman Jesan’s portfolio. Mention Grade Bondhu and your platform. Please leave out passwords, student IDs and grades.",
                "সহায়তা বা গোপনীয়তা নিয়ে প্রশ্ন থাকলে এমডি হাবিবুর রহমান জেসানের পোর্টফোলিওর যোগাযোগ অংশ ব্যবহার করুন। গ্রেড বন্ধু ও আপনার প্ল্যাটফর্মের নাম উল্লেখ করুন। পাসওয়ার্ড, শিক্ষার্থী আইডি ও ফল পাঠাবেন না।",
              )}
            </p>
            <a
              href={portfolio + "#contact"}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Contact Jesan", "জেসানকে বার্তা দিন")}{" "}
              <ArrowUpRight size={17} />
            </a>
          </section>
        </div>
      </div>
    </article>
  );
}
