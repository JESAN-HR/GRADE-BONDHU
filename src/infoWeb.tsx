import { renderToStaticMarkup } from "react-dom/server";
import { Languages } from "lucide-react";
import type { Plugin } from "vite";
import { InfoArticle } from "./InfoArticle.tsx";
import { infoPages, infoUrl, type InfoPath } from "./info.ts";
import { article } from "./infoContent.ts";

// Render public documents at build time. No access to app state or JavaScript
// is required for a reader arriving directly from a Play listing.
function documentPage(path: InfoPath, bn: boolean) {
  const { title, intro } = article(path, bn);
  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <html lang={bn ? "bn" : "en"}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="referrer" content="no-referrer" />
          <title>
            {title + (path === "/about" && !bn ? "" : " | Grade Bondhu")}
          </title>
          <meta name="description" content={intro} />
          <link rel="icon" href="/logo.svg" />
          <link rel="stylesheet" href="/guide.css" />
        </head>
        <body className="gb-public">
          <header>
            <div className="gb-wrap">
              <a href="/dashboard" className="gb-name">
                <img width="38" height="38" src="/logo.svg" alt="" />
                Grade Bondhu
              </a>
              <nav aria-label={bn ? "তথ্য" : "Information"}>
                {infoPages.map(([url, en, ba]) => (
                  <a
                    key={url}
                    href={infoUrl(url, bn)}
                    aria-current={url === path ? "page" : undefined}
                  >
                    {bn ? ba : en}
                  </a>
                ))}
              </nav>
              <a
                className="gb-language"
                href={infoUrl(path, !bn)}
                lang={bn ? "en" : "bn"}
              >
                <Languages size={17} />
                {bn ? "English" : "বাংলা"}
              </a>
            </div>
          </header>
          <main className="gb-wrap">
            <InfoArticle path={path} bn={bn} />
          </main>
          <footer className="gb-wrap">
            <strong>Grade Bondhu</strong>
            <a href="/semester-gpa">
              {bn ? "ক্যালকুলেটর খুলুন" : "Open calculator"} →
            </a>
          </footer>
        </body>
      </html>,
    )
  );
}

export function publicDocuments(): Plugin {
  const docs = new Map<string, string>();
  for (const [path] of infoPages)
    for (const bn of [false, true])
      docs.set(infoUrl(path, bn), documentPage(path, bn));
  return {
    name: "grade-bondhu-public-documents",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const html = docs.get((req.url ?? "").split("?")[0].replace(/\/$/, ""));
        if (!html) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      });
    },
    generateBundle() {
      for (const [path, source] of docs)
        this.emitFile({
          type: "asset",
          fileName: path.slice(1) + ".html",
          source,
        });
    },
  };
}
