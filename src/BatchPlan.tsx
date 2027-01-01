import { useApp, Note } from "./ui";
import {
  majorById,
  majors,
  plans,
  type Template,
  type Subject,
} from "./batchCatalog";
import {
  BrainCircuit,
  CodeXml,
  Network,
  Cpu,
  Check,
  ReceiptText,
} from "lucide-react";

export function MajorChoices({ select }: { select: (id: string) => void }) {
  const { t } = useApp();
  return (
    <section className="panel">
      <div className="body">
        <h2>{t("Choose your major", "মেজর বেছে নিন")}</h2>
        <p>
          {t(
            "Your choice fills in two Summer and two Fall electives. You can change it later.",
            "মেজর বেছে নিলে সামার ও ফলের দুটি করে ইলেক্টিভ যুক্ত হবে। পরে মেজর বদলানো যাবে।",
          )}
        </p>
        <div className="major-grid">
          {majors.map((m, i) => {
            const Icon = [BrainCircuit, CodeXml, Network, Cpu][i];
            return (
              <button
                type="button"
                key={m.id}
                className="major-card"
                onClick={() => select(m.id)}
              >
                <strong>
                  <Icon />
                  {m.name}
                </strong>
                {[0, 2].map((index) => (
                  <span key={index}>
                    <b>
                      {index === 0 ? t("Summer", "সামার") : t("Fall", "ফল")}
                    </b>
                    {m.courses
                      .slice(index, index + 2)
                      .map((c) => c.name)
                      .join(" · ")}
                  </span>
                ))}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MajorPlan({ id }: { id: string }) {
  const { t } = useApp(),
    major = majorById(id);
  if (!major) return null;
  return (
    <div className="major-plan">
      <strong>
        <Check />
        {major.name}
      </strong>
      <div className="grid2">
        {[0, 2].map((index) => (
          <div key={index}>
            <b>
              {index === 0
                ? t("Summer 2027", "সামার ২০২৭")
                : t("Fall 2027", "ফল ২০২৭")}
            </b>
            {major.courses.slice(index, index + 2).map((c) => (
              <p key={c.code}>
                {c.code} · {c.name}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function fee(c: Subject) {
  const kind =
    c.code === "CSE499"
      ? "Project"
      : c.code === "CSE412"
        ? "Lab"
        : /^(STA|ECO)/.test(c.code)
          ? "GED"
          : "Core";
  const rate = { Project: 3200, Lab: 5800, GED: 3500, Core: 5100 }[kind];
  return { ...c, kind, rate, amount: rate * c.credits };
}
export function PlanDetails({ template }: { template: Template }) {
  const { t } = useApp();
  const plan = plans.find((p) => p.name === template.name);
  if (!plan) return null;
  const fees = template.courses.map(fee);
  const tuition = fees.reduce((v, c) => v + c.amount, 0);
  const money = (n: number) => n.toLocaleString("en-US") + " BDT";
  return (
    <div className="batch-info">
      <Note>
        {plan.electives.length > 0
          ? t(
              "These electives follow Batch 64 and may change for Batch 66.",
              "ইলেক্টিভগুলো ব্যাচ ৬৪ অনুযায়ী দেওয়া। ব্যাচ ৬৬-এর জন্য বদলাতে পারে।",
            )
          : t(
              "All four majors share these Spring courses.",
              "চারটি মেজরের জন্যই স্প্রিংয়ের কোর্সগুলো একই।",
            )}{" "}
        {!plan.project &&
          t(
            "Fall FYDP is unconfirmed and excluded.",
            "ফলের এফওয়াইডিপি নিশ্চিত নয়, তাই হিসেবে ধরা হয়নি।",
          )}
      </Note>
      <details>
        <summary>
          <ReceiptText /> {t("Estimated fees", "সম্ভাব্য ফি")} ·{" "}
          {money(tuition + 14667)}
        </summary>
        <p>
          {template.name} · {plan.session} ·{" "}
          {t(
            "Student estimate. Check your university bill.",
            "শিক্ষার্থীর দেওয়া হিসাব। বিশ্ববিদ্যালয়ের বিল মিলিয়ে নিন।",
          )}
        </p>
        {fees.map((c) => (
          <div key={c.code} className="line">
            <span>
              {c.code} · {c.kind} · {c.credits} ×{" "}
              {c.rate.toLocaleString("en-US")}
            </span>
            <b>{money(c.amount)}</b>
          </div>
        ))}
        <div className="line">
          <b>{t("Tuition", "টিউশন ফি")}</b>
          {money(tuition)}
        </div>
        <div className="line">
          <b>{t("Semester fees", "সেমিস্টার ফি")}</b>
          {money(14667)}
        </div>
        <small>
          {t(
            "Campus development 4,500 · Extra-curricular 1,500 · Laboratory 2,667 · Library 500 · Semester 5,500",
            "ক্যাম্পাস উন্নয়ন ৪,৫০০ · সহশিক্ষা ১,৫০০ · ল্যাব ২,৬৬৭ · লাইব্রেরি ৫০০ · সেমিস্টার ৫,৫০০",
          )}
        </small>
        <div className="line">
          <b>{t("Due at registration", "রেজিস্ট্রেশনে প্রদেয়")}</b>
          {money(14667 + 20400)}
        </div>
        <div className="line">
          <b>{t("Due before finals", "ফাইনালের আগে প্রদেয়")}</b>
          {money(tuition - 20400)}
        </div>
      </details>
    </div>
  );
}
