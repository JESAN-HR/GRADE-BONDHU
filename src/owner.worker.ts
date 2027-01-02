// Decode the exact v1 envelope written by server/vault.mjs. The caller
// terminates this dedicated worker on exit, backgrounding or cancellation.
import { scrypt } from "@noble/hashes/scrypt.js";

async function readRecord(snapshot: string, password: string) {
  if (snapshot.length > 60000 || !/^v1\.[A-Za-z0-9+/]+={0,2}$/.test(snapshot))
    throw Error();
  const bytes = Uint8Array.from(atob(snapshot.slice(3)), (v) =>
    v.charCodeAt(0),
  );
  if (bytes.length <= 44) throw Error();
  const encoder = new TextEncoder();
  const pass = encoder.encode(password);
  const key = scrypt(pass, bytes.slice(0, 16), {
    N: 2 ** 17,
    r: 8,
    p: 1,
    dkLen: 32,
    maxmem: 192 * 1024 * 1024,
  });
  pass.fill(0);
  try {
    const aes = await crypto.subtle.importKey(
      "raw",
      new Uint8Array(key),
      "AES-GCM",
      false,
      ["decrypt"],
    );
    // Web Crypto expects the tag after the ciphertext.
    const body = new Uint8Array(bytes.length - 28);
    body.set(bytes.subarray(44));
    body.set(bytes.subarray(28, 44), body.length - 16);
    const compressed = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes.slice(16, 28),
        additionalData: encoder.encode("GradeBondhu-online-v1"),
      },
      aes,
      body,
    );
    const reader = new Blob([compressed])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"))
      .getReader();
    const decoder = new TextDecoder();
    let total = 0,
      json = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > 512 * 1024) throw Error();
      json += decoder.decode(value, { stream: true });
    }
    return JSON.parse(json + decoder.decode());
  } finally {
    key.fill(0);
  }
}
self.onmessage = async ({ data }) => {
  try {
    self.postMessage({
      status: 200,
      record: await readRecord(data.snapshot, data.password),
    });
  } catch (e) {
    self.postMessage({
      status:
        e instanceof DOMException && e.name === "OperationError" ? 401 : 503,
    });
  }
};
