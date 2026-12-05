-- AlterTable
ALTER TABLE "plan_row" ADD COLUMN     "focusLabel" TEXT,
ADD COLUMN     "scheduleKey" TEXT;

-- CreateIndex
CREATE INDEX "plan_row_scheduleKey_idx" ON "plan_row"("scheduleKey");

