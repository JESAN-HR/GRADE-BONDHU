import {
  scrypt,
  randomBytes,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";
import { promisify } from "node:util";
import { gzipSync, gunzipSync } from "node:zlib";

const derive = promisify(scrypt);
const parameters = { N: 2 ** 17, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
const header = (local) =>
  Buffer.from(local ? "GradeBondhu-local-v1" : "GradeBondhu-online-v1");
export async function seal(record, password, local, destination = "standard") {
  if (
    !password ||
    password.length > 128 ||
    (!local &&
      destination !== "repository" &&
      (password.length < 16 || /^\d+$/.test(password)))
  )
    throw Error("Use a long unique password for online access.");
  const salt = randomBytes(16),
    iv = randomBytes(12);
  const key = await derive(password, salt, 32, parameters);
  try {
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(header(local));
    const ciphertext = Buffer.concat([
      cipher.update(gzipSync(JSON.stringify(record))),
      cipher.final(),
    ]);
    const payload = Buffer.concat([
      salt,
      iv,
      cipher.getAuthTag(),
      ciphertext,
    ]).toString("base64");
    return (local ? "local-v1." : "v1.") + payload;
  } finally {
    key.fill(0);
  }
}

export async function unseal(value, password, local) {
  const prefix = local ? "local-v1." : "v1.";
  if (!value?.startsWith(prefix) || value.length > 60000)
    throw Error("Snapshot unavailable");
  const data = Buffer.from(value.slice(prefix.length), "base64");
  if (data.length <= 44) throw Error("Invalid snapshot");
  const key = await derive(password, data.subarray(0, 16), 32, parameters);
  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      key,
      data.subarray(16, 28),
    );
    decipher.setAAD(header(local));
    decipher.setAuthTag(data.subarray(28, 44));
    const packed = Buffer.concat([
      decipher.update(data.subarray(44)),
      decipher.final(),
    ]);
    return JSON.parse(
      gunzipSync(packed, { maxOutputLength: 512 * 1024 }).toString("utf8"),
    );
  } finally {
    key.fill(0);
  }
}
