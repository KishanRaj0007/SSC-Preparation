/* Prints a one-hour password reset link (for deployments without email).
   Usage: npm run reset-link -- you@example.com */
import { PrismaClient } from "@prisma/client";
import { createHash, randomBytes } from "crypto";

const db = new PrismaClient();
const email = (process.argv[2] ?? "").toLowerCase();
(async () => {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) throw new Error(`No user with email ${email}`);
  const token = randomBytes(32).toString("base64url");
  await db.passwordResetToken.create({
    data: { id: createHash("sha256").update(token).digest("hex"), userId: user.id, expiresAt: new Date(Date.now() + 3600e3) },
  });
  console.log(`${process.env.APP_URL ?? "http://localhost:3000"}/reset/${token}`);
})().finally(() => db.$disconnect());
