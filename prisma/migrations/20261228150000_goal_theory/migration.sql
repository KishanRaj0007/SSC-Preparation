-- Theory pages read per book chapter, the user's own minutes per page, and the last week whose current affairs were ticked.
-- Nullable, so that backups made before these columns existed can still be restored.
ALTER TABLE "GoalPlan" ADD COLUMN "theory" JSONB, ADD COLUMN "pageMin" JSONB, ADD COLUMN "newsOn" DATE;
