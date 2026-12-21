import { unseal } from "./vault.mjs";

// These counters protect one warm instance. Use a shared edge limit before launch.
export function createOwnerHandler({ localPort, readVault, now = Date.now }) {
  const local = Boolean(localPort);
  let attempts = new Map(),
    expires = 0,
    total = 0,
    running = 0;
  return async function handle(req, res) {
    res.setHeader("Cache-Control", "private, no-store, max-age=0");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("CDN-Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const end = (status, body = {}) => {
      res.statusCode = status;
      res.end(JSON.stringify(body));
    };
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return end(405);
    }
    const h = req.headers;
    const host = h.host;
    if (
      local &&
      !["localhost:" + localPort, "127.0.0.1:" + localPort].includes(host)
    )
      return end(403);
    if (
      !host ||
      h.origin !== (local ? "http://" : "https://") + host ||
      (h["sec-fetch-site"] && h["sec-fetch-site"] !== "same-origin")
    )
      return end(403);
    if (
      h["content-type"]?.split(";")[0].trim().toLowerCase() !==
      "application/json"
    )
      return end(415);
    if (Number(h["content-length"]) > 2048) return end(413);
    let password;
    try {
      const body = req.body;
      if (
        !body ||
        typeof body !== "object" ||
        Object.keys(body).length !== 1 ||
        typeof body.password !== "string" ||
        !body.password.length ||
        body.password.length > 128
      )
        return end(400);
      password = body.password;
    } catch {
      return end(400);
    }
    const vault = readVault()?.trim();
    const testVault = local && vault?.startsWith("local-v1.");
    if (!testVault && !vault?.startsWith("v1.")) return end(503);
    const ip = local
      ? "loopback"
      : h["x-vercel-forwarded-for"] ||
        h["x-forwarded-for"] ||
        req.socket?.remoteAddress ||
        "unknown";
    const time = now();
    if (time >= expires) {
      attempts = new Map();
      total = 0;
      expires = time + 60000;
    }
    const n = attempts.get(ip) || 0;
    if (n >= 5 || total >= 20 || running >= 2) {
      res.setHeader(
        "Retry-After",
        String(Math.max(1, Math.ceil((expires - time) / 1000))),
      );
      return end(429);
    }
    const window = attempts;
    window.set(ip, n + 1);
    total++;
    running++;
    try {
      const record = await unseal(vault, password, testVault);
      window.delete(ip);
      return end(200, record);
    } catch {
      return end(401);
    } finally {
      running--;
    }
  };
}
