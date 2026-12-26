import { Link } from "react-router-dom";
import { useApp } from "./ui";
import { native } from "./storage";
import { infoPages, infoUrl } from "./info";

export function InfoLinks() {
  const { s, t } = useApp();
  return (
    <div className="info-links noprint">
      {infoPages.map(([path, en, bn]) =>
        native ? (
          <Link key={path} to={path}>
            {t(en, bn)}
          </Link>
        ) : (
          <a key={path} href={infoUrl(path, s.prefs.lang === "bn")}>
            {t(en, bn)}
          </a>
        ),
      )}
    </div>
  );
}
