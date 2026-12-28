-- CreateTable
CREATE TABLE "GoalPlan" (
    "userId" TEXT NOT NULL,
    "startedOn" DATE NOT NULL,
    "endsOn" DATE NOT NULL,
    "lightDay" INTEGER NOT NULL DEFAULT 0,
    "deadlines" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "GoalPlan_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "GoalDay" (
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "plan" JSONB NOT NULL,
    "notedAt" TIMESTAMP(3),
    "doneAt" TIMESTAMP(3),
    "result" JSONB,

    CONSTRAINT "GoalDay_pkey" PRIMARY KEY ("userId","day")
);

-- AddForeignKey
ALTER TABLE "GoalPlan" ADD CONSTRAINT "GoalPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoalDay" ADD CONSTRAINT "GoalDay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

