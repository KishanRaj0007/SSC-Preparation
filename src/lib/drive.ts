import "server-only";
import { db } from "./db";
import { open, seal } from "./secret-box";

/**
 * Google Drive backup (free: uses your own Google account's 15 GB).
 * Scope `drive.file` only lets this app see files it created itself, never the rest of your Drive.
 * You create the OAuth client yourself (see GUIDE.md → Google Drive backup); its id/secret go in .env.
 */
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER = "CGL Prep OS backups";
export const DRIVE_KEEP = 14;

export const driveConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const redirectUri = () => process.env.GOOGLE_REDIRECT_URI || `${process.env.APP_URL ?? "http://localhost:3000"}/api/drive/callback`;

export function authUrl(state: string) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: redirectUri(), response_type: "code", scope: SCOPE,
    access_type: "offline", prompt: "consent", include_granted_scopes: "true", state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

async function token(body: Record<string, string>) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, ...body }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error_description || j.error || `token ${r.status}`);
  return j as { access_token: string; refresh_token?: string; expires_in: number };
}

export async function exchangeCode(userId: string, code: string) {
  const t = await token({ code, grant_type: "authorization_code", redirect_uri: redirectUri() });
  if (!t.refresh_token) throw new Error("Google did not return a refresh token. Remove the app's access at myaccount.google.com/permissions and connect again.");
  await db.integration.upsert({
    where: { userId_provider: { userId, provider: "google-drive" } },
    create: { userId, provider: "google-drive", refreshToken: seal(t.refresh_token), data: {} },
    update: { refreshToken: seal(t.refresh_token), data: {} },
  });
}

async function access(userId: string) {
  const i = await db.integration.findUnique({ where: { userId_provider: { userId, provider: "google-drive" } } });
  if (!i) throw new Error("Google Drive is not connected");
  const t = await token({ refresh_token: open(i.refreshToken), grant_type: "refresh_token" });
  return { at: t.access_token, integration: i };
}

async function api(at: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { authorization: `Bearer ${at}`, ...(init.headers ?? {}) } });
  if (!r.ok) throw new Error(`Drive ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : r.json();
}

async function folderId(userId: string, at: string, data: Record<string, unknown>) {
  if (typeof data.folderId === "string") {
    try {
      const f = await api(at, `https://www.googleapis.com/drive/v3/files/${data.folderId}?fields=id,trashed`);
      if (f && !f.trashed) return data.folderId as string;
    } catch { /* folder was deleted: create a new one */ }
  }
  const f = await api(at, "https://www.googleapis.com/drive/v3/files?fields=id", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: FOLDER, mimeType: "application/vnd.google-apps.folder" }) });
  await db.integration.update({ where: { userId_provider: { userId, provider: "google-drive" } }, data: { data: { ...data, folderId: f.id } } });
  return f.id as string;
}

/** Uploads one file into the app's Drive folder and keeps only the newest DRIVE_KEEP files of that kind. */
export async function driveUpload(userId: string, name: string, mime: string, body: Buffer, kindPrefix: string) {
  const { at, integration } = await access(userId);
  const folder = await folderId(userId, at, (integration.data ?? {}) as Record<string, unknown>);
  const boundary = `b${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name, parents: [folder] });
  const payload = Buffer.concat([
    Buffer.from(`--${boundary}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\ncontent-type: ${mime}\r\n\r\n`),
    body, Buffer.from(`\r\n--${boundary}--`),
  ]);
  const up = await api(at, "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size", { method: "POST", headers: { "content-type": `multipart/related; boundary=${boundary}` }, body: payload });
  // rotation
  const q = encodeURIComponent(`'${folder}' in parents and trashed=false and name contains '${kindPrefix}'`);
  const list = await api(at, `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=createdTime desc&fields=files(id,name)&pageSize=100`);
  for (const f of (list?.files ?? []).slice(DRIVE_KEEP)) await api(at, `https://www.googleapis.com/drive/v3/files/${f.id}`, { method: "DELETE" });
  return up as { id: string; name: string; size?: string };
}

export async function driveDisconnect(userId: string) {
  const i = await db.integration.findUnique({ where: { userId_provider: { userId, provider: "google-drive" } } });
  if (!i) return;
  try { await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(open(i.refreshToken))}`, { method: "POST" }); } catch { /* revoke is best effort */ }
  await db.integration.delete({ where: { id: i.id } });
}
