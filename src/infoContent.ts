import type { InfoPath } from "./info.ts";

export interface Article {
  title: string;
  intro: string;
  sections: [string, string][];
}

export function article(path: InfoPath, bn: boolean): Article {
  const t = (en: string, bangla: string) => (bn ? bangla : en);
  if (path === "/about")
    return {
      title: t("About Grade Bondhu", "গ্রেড বন্ধু পরিচিতি"),
      intro: t(
        "A free GPA and CGPA calculator for university students in Bangladesh. Track your semesters and plan the next one in English or Bangla, even offline.",
        "বাংলাদেশের বিশ্ববিদ্যালয় শিক্ষার্থীদের জন্য বিনামূল্যে জিপিএ ও সিজিপিএ হিসাবের সঙ্গী। বাংলা বা ইংরেজিতে সেমিস্টারের ফল রাখুন, পরের সেমিস্টারের পরিকল্পনা করুন। অফলাইনেও কাজ করে।",
      ),
      sections: [
        [
          t("Calculate a semester", "সেমিস্টারের জিপিএ"),
          t(
            "Choose your university’s grading scale or create your own. Enter credits and grades, marks or grade points. Grade Bondhu weights each course by its credits, so a three-credit course counts twice as much as a 1.5-credit lab.",
            "বিশ্ববিদ্যালয়ের গ্রেডিং স্কেল বেছে নিন বা নিজের স্কেল বানান। ক্রেডিটের সঙ্গে গ্রেড, নম্বর বা গ্রেড পয়েন্ট দিন। ক্রেডিট অনুযায়ী হিসাব হয় বলে ৩ ক্রেডিটের কোর্সের প্রভাব ১.৫ ক্রেডিটের ল্যাবের দ্বিগুণ।",
          ),
        ],
        [
          t("See your progress", "অগ্রগতি দেখুন"),
          t(
            "Save each semester to see your overall CGPA and compare it with each term’s GPA on the semester graph. If you already know your previous CGPA and credits, enter them as a starting point.",
            "প্রতি সেমিস্টারের ফল সংরক্ষণ করুন। গ্রাফে সেমিস্টারভিত্তিক জিপিএ ও সামগ্রিক সিজিপিএ তুলনা করুন। আগের সিজিপিএ ও ক্রেডিট জানা থাকলে সেগুলো দিয়েও শুরু করতে পারেন।",
          ),
        ],
        [
          t("Plan before results arrive", "ফল প্রকাশের আগেই পরিকল্পনা"),
          t(
            "Try different grades without changing your saved semesters. Estimate the final exam marks you need, explore retakes or check what GPA would bring you closer to a target CGPA.",
            "সংরক্ষিত ফল না বদলিয়ে বিভিন্ন গ্রেড দিয়ে হিসাব করুন। ফাইনালে কত নম্বর লাগবে, রিটেক দিলে কী হবে বা লক্ষ্য পূরণে কত জিপিএ দরকার দেখুন।",
          ),
        ],
        [
          t("Keep a copy you control", "নিজের কাছে কপি রাখুন"),
          t(
            "There is no student sign-up or automatic sync. Android works offline from installation. On the web, wait for “Ready offline” on your first visit. Use Backup & restore to move your grades between devices.",
            "শিক্ষার্থী অ্যাকাউন্ট বা স্বয়ংক্রিয় সিঙ্ক নেই। অ্যান্ড্রয়েডে ইনস্টল করলেই অফলাইনে চলবে। ওয়েবে প্রথমবার ‘অফলাইনে প্রস্তুত’ লেখা পর্যন্ত অপেক্ষা করুন। অন্য ডিভাইসে ফল নিতে ‘ব্যাকআপ ও পুনরুদ্ধার’ ব্যবহার করুন।",
          ),
        ],
        [
          t("Who built Grade Bondhu?", "গ্রেড বন্ধু কার তৈরি?"),
          t(
            "MD Habibur Rahman Jesan built Grade Bondhu as an independent student project. Results are estimates. Check your university’s grading and retake rules against your official transcript.",
            "এমডি হাবিবুর রহমান জেসান ব্যক্তিগত শিক্ষার্থী প্রকল্প হিসেবে গ্রেড বন্ধু তৈরি করেছেন। হিসাবগুলো আনুমানিক। বিশ্ববিদ্যালয়ের গ্রেডিং ও রিটেকের নিয়ম এবং অফিসিয়াল ফলের সঙ্গে মিলিয়ে নিন।",
          ),
        ],
      ],
    };
  if (path === "/delete-data")
    return {
      title: t("Delete Data", "তথ্য মুছুন"),
      intro: t(
        "Grade Bondhu stores your grades on the device where you entered them. You can erase them yourself. There is no student account to close or server request to submit.",
        "যে ডিভাইসে গ্রেড লিখেছেন, গ্রেড বন্ধু সেখানেই তা রাখে। নিজেই তথ্য মুছতে পারবেন। শিক্ষার্থী অ্যাকাউন্ট বন্ধ করতে বা সার্ভারে অনুরোধ পাঠাতে হবে না।",
      ),
      sections: [
        [
          t("Before you erase", "মোছার আগে"),
          t(
            "Erasing is permanent. If you want a copy, use Backup & restore first. Close other Grade Bondhu tabs. Reading this page or opening settings does not delete anything.",
            "মুছে দিলে আর ফিরিয়ে আনা যাবে না। কপি রাখতে চাইলে আগে ‘ব্যাকআপ ও পুনরুদ্ধার’ ব্যবহার করুন। গ্রেড বন্ধুর অন্য ট্যাবগুলো বন্ধ করুন। এই পাতা পড়লে বা সেটিংস খুললে কিছু মুছবে না।",
          ),
        ],
        [
          t("In the Android app", "অ্যান্ড্রয়েড অ্যাপে"),
          t(
            "Open Grade Bondhu on your phone. Open the menu and choose Settings → Privacy & data → Erase all local data. Read the warning and confirm. If you cannot open the app, use Android Settings → Apps → Grade Bondhu → Storage → Clear storage (or Clear data). This also resets the app lock. Clearing cache alone leaves grades in place.",
            "ফোনে গ্রেড বন্ধু খুলুন। মেনুর সেটিংস থেকে ‘গোপনীয়তা ও তথ্য’ → ‘স্থানীয় সব তথ্য মুছুন’ বেছে নিন। সতর্কবার্তা পড়ে নিশ্চিত করুন। অ্যাপ না খুললে Android Settings → Apps → Grade Bondhu → Storage → Clear storage বা Clear data ব্যবহার করুন। এতে অ্যাপের লকও রিসেট হবে। শুধু ক্যাশ মুছলে ফল থেকে যাবে।",
          ),
        ],
        [
          t("In a web browser", "ওয়েব ব্রাউজারে"),
          t(
            "Use the same website, browser and profile where you saved grades. Open Privacy & data, select Erase all local data and confirm. To remove offline files too, clear this site’s data in your browser settings. A website cannot erase a separate Android installation.",
            "যে ওয়েবসাইট, ব্রাউজার ও প্রোফাইলে ফল রেখেছেন সেখানে ‘গোপনীয়তা ও তথ্য’ খুলুন। ‘স্থানীয় সব তথ্য মুছুন’ চাপ দিয়ে নিশ্চিত করুন। অফলাইন ফাইলও মুছতে ব্রাউজারের সেটিংসে এই সাইটের ডেটা মুছুন। ওয়েবসাইট থেকে আলাদা অ্যান্ড্রয়েড অ্যাপের তথ্য মুছবে না।",
          ),
        ],
        [
          t("What gets removed", "যা মুছে যাবে"),
          t(
            "After confirmation, the calculator resets your saved semesters, course history, current draft, previous credits and CGPA, scenarios, custom scales and preferences. Reopen My semesters to check that it is empty. An empty local record remains so an older tab cannot restore your grades.",
            "নিশ্চিত করলে সেমিস্টার, কোর্সের ইতিহাস, খসড়া, আগের ক্রেডিট ও সিজিপিএ, পরিকল্পনা, নিজস্ব স্কেল ও পছন্দ রিসেট হয়। ‘আমার সেমিস্টার’ আবার খুলে দেখুন তালিকা খালি কি না। পুরোনো ট্যাব যেন ফল ফেরাতে না পারে তাই একটি খালি রেকর্ড থাকে।",
          ),
        ],
        [
          t("Other copies and backups", "অন্য কপি ও ব্যাকআপ"),
          t(
            "Repeat on every device and browser profile you used. Delete exported JSON backups, CSV files, PDFs and screenshots from Downloads, cloud storage and trash separately. Local erasure leaves the optional Android app lock and the owner’s separate web record unchanged.",
            "প্রতিটি ডিভাইস ও ব্রাউজার প্রোফাইলে আলাদাভাবে মুছুন। ডাউনলোড, ক্লাউড ও ট্র্যাশ থেকে JSON ব্যাকআপ, CSV, PDF ও স্ক্রিনশট আলাদাভাবে মুছুন। অ্যাপের ভেতরে তথ্য মুছলে অ্যান্ড্রয়েডের ঐচ্ছিক অ্যাপ লক ও মালিকের আলাদা ওয়েব রেকর্ড বদলাবে না।",
          ),
        ],
      ],
    };
  return {
    title: t("Privacy Policy", "গোপনীয়তা নীতি"),
    intro: t(
      "Grade Bondhu calculates your GPA and CGPA on your device. We don’t receive your student records when you use the calculator. You don’t need an account. There are no ads or analytics.",
      "গ্রেড বন্ধু আপনার ডিভাইসেই জিপিএ ও সিজিপিএ হিসাব করে। হিসাবের সময় আপনার শিক্ষার তথ্য আমাদের কাছে আসে না। শিক্ষার্থী অ্যাকাউন্ট, বিজ্ঞাপন বা অ্যানালিটিক্স নেই।",
    ),
    sections: [
      [
        t("What the calculator stores", "ক্যালকুলেটরে যা থাকে"),
        t(
          "The Android app and website use the course names, grades, marks, credits, semester details and plans you enter to calculate results and show progress. They save your drafts, history, grading rules and preferences, including any nickname you choose, so you can resume later.",
          "অ্যান্ড্রয়েড অ্যাপ ও ওয়েবসাইট আপনার দেওয়া কোর্সের নাম, গ্রেড, নম্বর, ক্রেডিট, সেমিস্টার ও পরিকল্পনা দিয়ে ফল ও অগ্রগতি দেখায়। পরে কাজ চালাতে খসড়া, ইতিহাস, গ্রেডিং নিয়ম, পছন্দ ও ঐচ্ছিক ডাকনাম সংরক্ষণ করে।",
        ),
      ],
      [
        t("Where your data lives", "তথ্য কোথায় থাকে"),
        t(
          "Android stores grades in a private SQLite database. The website uses IndexedDB for each browser profile and caches app files for offline use. Session storage remembers when you dismiss the welcome window. Student calculations do not sync to our servers. We do not sell student data or share it with advertisers.",
          "অ্যান্ড্রয়েডে অ্যাপের নিজস্ব SQLite ডেটাবেসে ফল থাকে। ওয়েবসাইট প্রতিটি ব্রাউজার প্রোফাইলের IndexedDB ব্যবহার করে ও অফলাইনের জন্য অ্যাপের ফাইল রাখে। স্বাগত বার্তা বন্ধ করার তথ্য সেশন স্টোরেজে থাকে। শিক্ষার্থীর ফল আমাদের সার্ভারে সিঙ্ক হয় না। শিক্ষার্থীর তথ্য আমরা বিক্রি করি না বা বিজ্ঞাপনদাতাকে দিই না।",
        ),
      ],
      [
        t("Device security", "ডিভাইসের নিরাপত্তা"),
        t(
          "Hiding results only masks the screen. The optional Android lock asks the operating system to verify your identity. Grade Bondhu gets the outcome, never your device PIN or biometric data. The app does not separately encrypt its local database. Keep your device and browser profile secure.",
          "ফল লুকালে শুধু পর্দায় ফল আড়াল হয়। ঐচ্ছিক অ্যান্ড্রয়েড লকে পরিচয় যাচাই করে অপারেটিং সিস্টেম। গ্রেড বন্ধু শুধু যাচাইয়ের ফল পায়, পিন বা বায়োমেট্রিক তথ্য পায় না। অ্যাপ স্থানীয় ডেটাবেস আলাদা করে এনক্রিপ্ট করে না। ডিভাইস ও ব্রাউজার প্রোফাইল সুরক্ষিত রাখুন।",
        ),
      ],
      [
        t("Backups, files and links", "ব্যাকআপ, ফাইল ও লিংক"),
        t(
          "Files you select for import are read locally. When you export or print, the destination you choose may receive grades. Plain JSON, CSV and PDF files can be read by anyone with access. Use password-protected backups for sensitive records. External sites, storage providers and print services follow their own privacy policies.",
          "ইমপোর্টের জন্য বেছে নেওয়া ফাইল ডিভাইসেই পড়া হয়। এক্সপোর্ট বা প্রিন্ট করলে পছন্দের গন্তব্যে ফল যেতে পারে। সাধারণ JSON, CSV বা PDF ফাইল হাতে পেলেই পড়া যায়। সংবেদনশীল তথ্যের ব্যাকআপে পাসওয়ার্ড দিন। বাইরের সাইট, স্টোরেজ ও প্রিন্ট সেবার নিজস্ব নীতি প্রযোজ্য।",
        ),
      ],
      [
        t("Website and owner portal", "ওয়েবসাইট ও মালিকের পোর্টাল"),
        t(
          "Our web host, Vercel, may process request details such as IP address, browser and requested URL to serve and secure the site. The separate Jesan’s Maya web portal sends the owner’s password over HTTPS to unlock an encrypted owner record. The server uses IP addresses for short-term request limits. The browser clears the unlocked view on lock or exit. This portal is separate from the Android app and student calculations.",
          "সাইট চালানো ও নিরাপত্তার জন্য ওয়েব হোস্ট Vercel আইপি ঠিকানা, ব্রাউজার ও অনুরোধ করা URL প্রক্রিয়া করতে পারে। Jesan’s Maya ওয়েব পোর্টালে মালিকের এনক্রিপ্ট করা ফল খুলতে HTTPS দিয়ে তাঁর পাসওয়ার্ড সার্ভারে যায়। অনুরোধের হার সীমিত করতে সার্ভার স্বল্প সময়ের জন্য আইপি ঠিকানা ব্যবহার করে। লক করলে বা বের হলে খোলা ফল সরে যায়। এই পোর্টাল অ্যান্ড্রয়েড অ্যাপ ও শিক্ষার্থীর হিসাব থেকে আলাদা।",
        ),
      ],
      [
        t("Retention and deletion", "তথ্য কত দিন থাকে ও কীভাবে মুছবেন"),
        t(
          "Local records have no automatic expiry. They remain until you erase them, clear storage, uninstall the app or the browser removes site data. Use Privacy & data → Erase all local data to reset the calculator. Exports remain wherever you saved them. The encrypted owner record stays separate until the owner removes or replaces it.",
          "স্থানীয় ফলের নির্দিষ্ট মেয়াদ নেই। নিজে মুছলে, স্টোরেজ পরিষ্কার করলে, অ্যাপ সরালে বা ব্রাউজার সাইটের ডেটা সরালে তা মুছে যায়। ক্যালকুলেটর রিসেট করতে ‘গোপনীয়তা ও তথ্য’ → ‘স্থানীয় সব তথ্য মুছুন’ ব্যবহার করুন। এক্সপোর্ট করা ফাইল আলাদা থাকে। মালিকের এনক্রিপ্ট করা রেকর্ড তিনি সরানো বা বদলানো পর্যন্ত আলাদা থাকে।",
        ),
      ],
    ],
  };
}
