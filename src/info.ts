export const infoPages = [
  ["/about", "About", "পরিচিতি"],
  ["/privacy-policy", "Privacy Policy", "গোপনীয়তা নীতি"],
  ["/delete-data", "Delete Data", "তথ্য মুছুন"],
] as const;
export type InfoPath = (typeof infoPages)[number][0];
export const infoUrl = (path: InfoPath, bn: boolean) =>
  (bn ? "/bn" : "") + path;
export const portfolio = "https://jesan-hr.github.io/PORTFOLIO/";
