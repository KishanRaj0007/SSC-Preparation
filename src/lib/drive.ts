import "server-only";
import { createHash } from "crypto";
import { db } from "./db";
import { open, seal } from "./secret-box";

/**
 * Google Drive backup (free: uses your own Google account's 15 GB).
 * Scope `drive.file` only lets this app see files it created itself, never the rest of your Drive.
 * You create the OAuth client yourself (see GUIDE.md → Google Drive backup); its id/secret go in .env.
 */
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER = "CGL Prep OS backups";
/** The two kinds of backup file. Each kind keeps only its newest file in Drive. */
export const DRIVE_KIND = { json: /^ssc-backup-.*\.json$/, dump: /^ssc-\d{8}-\d{4}\.dump$/ };
export const DRIVE_EXPIRED = "Google access expired or was revoked. Press Reconnect Google Drive in Settings → Backup.";
/** Is this stored failure message an expired / revoked sign-in? (Includes Google's own wording, saved by older runs.) */
export const isDriveExpired = (message?: string | null) => !!message && /expired or (was )?revoked|invalid_grant/i.test(message);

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
  // Google's description ("Token has been expired or revoked.") says nothing about the fix: replace it with one that does
  if (!r.ok) throw new Error(j.error === "invalid_grant" && body.grant_type === "refresh_token" ? DRIVE_EXPIRED : j.error_description || j.error || `token ${r.status}`);
  return j as { access_token: string; refresh_token?: string; expires_in: number };
}

export async function exchangeCode(userId: string, code: string) {
  const t = await token({ code, grant_type: "authorization_code", redirect_uri: redirectUri() });
  if (!t.refresh_token) throw new Error("Google did not return a refresh token. Remove the app's access at myaccount.google.com/permissions and connect again.");
  await db.integration.upsert({
    where: { userId_provider: { userId, provider: "google-drive" } },
    create: { userId, provider: "google-drive", refreshToken: seal(t.refresh_token), data: {} },
    // `data` (the backup folder id) is kept: driveUpload checks it and finds or makes a folder if it is not usable
    update: { refreshToken: seal(t.refresh_token), createdAt: new Date() },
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
    } catch { /* folder was deleted, or belongs to another Google account */ }
  }
  // after Disconnect → Connect the id is gone, but the app can still see the folder it made earlier
  const q = encodeURIComponent(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  const found = await api(at, `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=createdTime desc&fields=files(id)&pageSize=1`);
  const f = found?.files?.[0] ?? await api(at, "https://www.googleapis.com/drive/v3/files?fields=id", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: FOLDER, mimeType: "application/vnd.google-apps.folder" }) });
  await db.integration.update({ where: { userId_provider: { userId, provider: "google-drive" } }, data: { data: { ...data, folderId: f.id } } });
  return f.id as string;
}

/**
 * Uploads one file into the app's Drive folder, then moves the older files of the same kind to Drive's bin
 * (Google empties it after 30 days). The old backup is touched only after Google confirms the new one is intact.
 */
export async function driveUpload(userId: string, name: string, mime: string, body: Buffer, kind: RegExp) {
  const { at, integration } = await access(userId);
  const folder = await folderId(userId, at, (integration.data ?? {}) as Record<string, unknown>);
  const boundary = `b${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name, parents: [folder] });
  const payload = Buffer.concat([
    Buffer.from(`--${boundary}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\ncontent-type: ${mime}\r\n\r\n`),
    body, Buffer.from(`\r\n--${boundary}--`),
  ]);
  const up = await api(at, "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,md5Checksum", { method: "POST", headers: { "content-type": `multipart/related; boundary=${boundary}` }, body: payload }) as { id: string; name: string; md5Checksum?: string };
  const bin = (id: string) => api(at, `https://www.googleapis.com/drive/v3/files/${id}?fields=id`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ trashed: true }) });
  if (up.md5Checksum !== createHash("md5").update(body).digest("hex")) {
    await bin(up.id).catch(() => {});
    throw new Error("The file arrived damaged in Google Drive. The previous backup was kept; try again.");
  }
  // The new backup is safe by now, so a clean-up problem is not a failed backup: the next run clears what is left.
  try {
    const q = encodeURIComponent(`'${folder}' in parents and trashed=false`);
    const list = await api(at, `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=1000`) as { files?: { id: string; name: string }[] };
    for (const f of list.files ?? []) if (f.id !== up.id && kind.test(f.name)) await bin(f.id);
  } catch (e) { console.warn(`Could not remove older Drive backups: ${(e as Error).message}`); }
  return up;
}

export async function driveDisconnect(userId: string) {
  const i = await db.integration.findUnique({ where: { userId_provider: { userId, provider: "google-drive" } } });
  if (!i) return;
  try { await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(open(i.refreshToken))}`, { method: "POST" }); } catch { /* revoke is best effort */ }
  await db.integration.delete({ where: { id: i.id } });
}
