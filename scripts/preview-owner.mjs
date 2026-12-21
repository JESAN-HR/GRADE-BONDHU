import { preview } from "vite";
import { readFileSync, existsSync } from "node:fs";
import { createOwnerHandler } from "../server/owner-handler.mjs";
const port = Number(process.argv[2] || 4174);
const path = existsSync("server/owner.vault")
  ? "server/owner.vault"
  : ".tools/owner-local.vault";
const handler = createOwnerHandler({
  localPort: port,
  readVault: () => (existsSync(path) ? readFileSync(path, "utf8") : undefined),
});
const app = await preview({
  preview: { host: "127.0.0.1", port, strictPort: true, cors: false },
  plugins: [
    {
      name: "local-private-results",
      configurePreviewServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url?.startsWith("/api/")) return next();
          if (req.url !== "/api/owner") {
            res.statusCode = 404;
            res.end();
            return;
          }
          try {
            if (req.method === "POST") {
              let raw = "";
              for await (const chunk of req) {
                raw += chunk.toString("utf8");
                if (Buffer.byteLength(raw) > 2048) {
                  res.statusCode = 413;
                  res.end();
                  return;
                }
              }
              try {
                req.body = JSON.parse(raw);
              } catch {
                req.body = null;
              }
            }
            await handler(req, res);
          } catch {
            res.statusCode = 503;
            res.end();
          }
        });
      },
    },
  ],
});
app.printUrls();
