import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * Encrypts tokens at rest (AES-256-GCM). The key comes from INTEGRATION_KEY in .env (any long random string).
 * Without it, connecting Google Drive is refused rather than storing a refresh token in plain text.
 */
function key() {
  const k = process.env.INTEGRATION_KEY;
  if (!k || k.length < 24) throw new Error("Set INTEGRATION_KEY (24+ random characters) in .env first.");
  return createHash("sha256").update(k).digest();
}
export const hasIntegrationKey = () => (process.env.INTEGRATION_KEY ?? "").length >= 24;

export function seal(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${enc.toString("base64url")}`;
}
export function open(sealed: string) {
  const [v, iv, tag, enc] = sealed.split(".");
  if (v !== "v1") throw new Error("Unknown token format");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(enc, "base64url")), d.final()]).toString("utf8");
}
