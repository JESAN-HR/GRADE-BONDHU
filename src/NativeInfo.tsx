import { useLocation } from "react-router-dom";
import type { MouseEvent } from "react";
import { InfoArticle } from "./InfoArticle";
import { useApp } from "./ui";
import { Device } from "./platform";
import { infoPages } from "./info";

export default function NativeInfo() {
  const { pathname } = useLocation();
  const { go, t, s } = useApp();
  const page = infoPages.find(([url]) => pathname === url);
  if (!page) return null;
  function follow(e: MouseEvent<HTMLDivElement>) {
    const link = (e.target as Element).closest("a");
    if (!link) return;
    e.preventDefault();
    if (link.origin === location.origin)
      go(link.pathname.replace(/^\/bn\//, "/"));
    else
      void Device.open({ url: link.href }).catch(() =>
        alert(t("Could not open the browser.", "ব্রাউজার খোলা যায়নি।")),
      );
  }
  return (
    <div className="gb-native" onClick={follow}>
      <InfoArticle path={page[0]} bn={s.prefs.lang === "bn"} embedded />
    </div>
  );
}
