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
      {page[0] === "/privacy-policy" && (
        <p className="phone-card">
          {t(
            "Android includes an encrypted copy of the owner’s academic record. The owner password is checked offline. The record locks when you leave the portal. It is separate from student data and changes only with app updates.",
            "অ্যান্ড্রয়েডে মালিকের ফলের এনক্রিপ্ট করা কপি থাকে। পাসওয়ার্ড অফলাইনে যাচাই হয়। পোর্টাল ছাড়লে ফল লক হয়। এটি শিক্ষার্থীর তথ্য থেকে আলাদা এবং শুধু অ্যাপ আপডেটে বদলায়।",
          )}
        </p>
      )}
      <InfoArticle path={page[0]} bn={s.prefs.lang === "bn"} embedded />
    </div>
  );
}
