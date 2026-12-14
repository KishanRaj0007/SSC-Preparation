-- AlterEnum
ALTER TYPE "SubjectCode" ADD VALUE 'COMPUTER';

-- AlterEnum
ALTER TYPE "TheoryKind" ADD VALUE 'CUSTOM';

-- AlterEnum
ALTER TYPE "ErrorCategory" ADD VALUE 'UNTAGGED';

-- DropIndex
DROP INDEX "ErrorEntry_userId_questionId_idx";

-- AlterTable
ALTER TABLE "TheoryItem" ADD COLUMN     "customKind" TEXT,
ADD COLUMN     "imageKey" TEXT;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "examTier" INTEGER;

-- AlterTable
ALTER TABLE "QuestionState" ADD COLUMN     "bookmarkTags" TEXT[],
ADD COLUMN     "inBank" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "longMethod" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "retiredAt" TIMESTAMP(3),
ADD COLUMN     "wrongStreak" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "ErrorEntry" ADD COLUMN     "cleanStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastWrongKey" TEXT,
ADD COLUMN     "mockAttemptId" TEXT,
ADD COLUMN     "mockTitle" TEXT,
ADD COLUMN     "origin" TEXT NOT NULL DEFAULT 'practice',
ADD COLUMN     "relapsed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "resolvedAt" TIMESTAMP(3),
ADD COLUMN     "severity" TEXT NOT NULL DEFAULT 'yellow',
ADD COLUMN     "trap" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "wrongCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "archived" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "subject" "SubjectCode",
ADD COLUMN     "tags" TEXT[];

-- AlterTable
ALTER TABLE "Flashcard" ADD COLUMN     "chapterId" TEXT,
ADD COLUMN     "imageKey" TEXT,
ADD COLUMN     "occlusions" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "subject" "SubjectCode";

-- AlterTable
ALTER TABLE "MockTemplate" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "MockAttempt" ADD COLUMN     "attemptNo" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'custom',
ADD COLUMN     "reattempt" JSONB,
ADD COLUMN     "retakeOf" TEXT,
ADD COLUMN     "seq" INTEGER,
ADD COLUMN     "state" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "PlanTask" ADD COLUMN     "metric" TEXT,
ADD COLUMN     "routineId" TEXT;

-- CreateTable
CREATE TABLE "PlanRoutine" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'custom',
    "subject" "SubjectCode",
    "target" INTEGER,
    "link" TEXT,
    "metric" TEXT,
    "weekdays" INTEGER[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanRoutine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Integration" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "refreshToken" TEXT NOT NULL,
    "data" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Integration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BackupRun" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "fileName" TEXT,
    "bytes" INTEGER,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BackupRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TypingResult" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seconds" INTEGER NOT NULL,
    "keystrokes" INTEGER NOT NULL,
    "words" INTEGER NOT NULL,
    "errors" INTEGER NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "passage" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TypingResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Integration_userId_provider_key" ON "Integration"("userId", "provider");

-- CreateIndex
CREATE INDEX "BackupRun_userId_createdAt_idx" ON "BackupRun"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "TypingResult_userId_createdAt_idx" ON "TypingResult"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Question_examTier_idx" ON "Question"("examTier");

-- CreateIndex
CREATE INDEX "ErrorEntry_userId_severity_idx" ON "ErrorEntry"("userId", "severity");

-- CreateIndex
CREATE UNIQUE INDEX "ErrorEntry_userId_questionId_key" ON "ErrorEntry"("userId", "questionId");

-- AddForeignKey
ALTER TABLE "PlanRoutine" ADD CONSTRAINT "PlanRoutine_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Integration" ADD CONSTRAINT "Integration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BackupRun" ADD CONSTRAINT "BackupRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TypingResult" ADD CONSTRAINT "TypingResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill: tier of each question from its exam line
UPDATE "Question" SET "examTier" = 2 WHERE "examTier" IS NULL AND ("examName" ~* 'tier[- ]?(ii|2)\y' OR "examRaw" ~* 'tier[- ]?(ii|2)\y');
UPDATE "Question" SET "examTier" = 1 WHERE "examTier" IS NULL AND ("examName" ~* 'tier[- ]?(i|1)\y' OR "examRaw" ~* 'tier[- ]?(i|1)\y');
-- Backfill: mock kinds from template names
UPDATE "MockAttempt" SET "kind" = 'tier1' WHERE title ~* 'tier[- ]?i\y' AND title !~* 'tier[- ]?ii';
UPDATE "MockAttempt" SET "kind" = 'tier2' WHERE title ~* 'tier[- ]?ii';
