import {
  Sun,
  Moon,
  Contrast,
  Monitor,
  Check as Tick,
  RotateCcw,
} from "lucide-react";
import { appearance, fonts, modes, accents } from "./model";
import { Panel, useApp } from "./ui";
export const colors = [
  "#191919",
  "#008561",
  "#2169cd",
  "#8147c5",
  "#e3a838",
  "#cb345b",
  "#008a9c",
];
export default function Appearance() {
  const {
    s: { prefs: p },
    prefs,
    t,
  } = useApp();
  const selected = (v: boolean) => v && <Tick className="tick" />;
  return (
    <div className="stack">
      <div className="intro">
        <h1>{t("Appearance", "সাজসজ্জা")}</h1>
        <button className="outline" onClick={() => prefs(appearance)}>
          <RotateCcw />
          {t("Restore appearance defaults", "ডিফল্ট সাজসজ্জা")}
        </button>
      </div>
      <Panel title={t("Theme mode", "থিম মোড")}>
        <div className="tiles">
          {modes.map((mode, i) => {
            const Icon = [Sun, Moon, Contrast, Monitor][i];
            return (
              <button
                key={mode}
                aria-pressed={p.mode === mode}
                onClick={() => prefs({ mode })}
              >
                <Icon />
                {t(mode, ["হালকা", "গাঢ়", "আংশিক গাঢ়", "সিস্টেম"][i])}
                {selected(mode === p.mode)}
              </button>
            );
          })}
        </div>
      </Panel>
      <Panel title={t("Accent colour", "প্রধান রং")}>
        <div className="flex swatches">
          {accents.map((accent, i) => (
            <button
              key={accent}
              title={t(
                accent,
                [
                  "কয়লা কালো",
                  "সবুজ",
                  "নীল",
                  "বেগুনি",
                  "সোনালি",
                  "গোলাপি",
                  "আকাশি",
                ][i],
              )}
              style={{
                background: colors[i],
                color: accent === "Gold" ? "#312407" : "white",
              }}
              aria-pressed={p.accent === accent}
              onClick={() => prefs({ accent })}
            >
              {p.accent === accent && <Tick />}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={t("Typography", "ফন্ট")}>
        <div className="typegrid">
          {fonts.map((font) => (
            <button
              key={font}
              data-font={font}
              aria-pressed={font === p.font}
              onClick={() => prefs({ font })}
            >
              <h3>{font}</h3>
              <span>
                {t("Semester 4 · 15 credits", "সেমিস্টার ৪ · ১৫ ক্রেডিট")} · GPA
                3.72
              </span>
              {selected(font === p.font)}
            </button>
          ))}
        </div>
        <label className="slider">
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
    </div>
  );
}
