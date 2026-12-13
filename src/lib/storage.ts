import "server-only";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { promises as fs } from "fs";
import path from "path";

/**
 * Object storage for PDFs and page images.
 *  - STORAGE_DRIVER=s3  → any S3-compatible bucket (Cloudflare R2 recommended: 10 GB free, no egress fees)
 *  - STORAGE_DRIVER=local → a folder on disk (development only; Vercel's filesystem is temporary)
 */
const driver = process.env.STORAGE_DRIVER ?? "local";

function s3() {
  return new S3Client({
    region: process.env.S3_REGION ?? "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    },
  });
}

const localRoot = () => path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_STORAGE_DIR ?? "./.localdb/storage");

function safeKey(key: string) {
  if (key.includes("..") || path.isAbsolute(key)) throw new Error("invalid key");
  return key;
}

export const storageDriver = driver;

export async function putObject(key: string, body: Buffer, contentType: string) {
  safeKey(key);
  if (driver === "s3") {
    await s3().send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, Body: body, ContentType: contentType }));
    return;
  }
  const p = path.join(/*turbopackIgnore: true*/ localRoot(), key);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, body);
}

/** Browser uploads go straight to the bucket (large PDFs never pass through a serverless function). */
export async function presignUpload(key: string, contentType: string) {
  safeKey(key);
  if (driver !== "s3") return null;
  return getSignedUrl(s3(), new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, ContentType: contentType }), {
    expiresIn: 3600,
  });
}

export async function readUrl(key: string) {
  safeKey(key);
  if (driver === "s3") {
    return getSignedUrl(s3(), new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }), { expiresIn: 3600 });
  }
  return `/api/files/${key.split("/").map(encodeURIComponent).join("/")}`;
}

export async function readLocal(key: string) {
  safeKey(key);
  return fs.readFile(path.join(/*turbopackIgnore: true*/ localRoot(), key));
}
