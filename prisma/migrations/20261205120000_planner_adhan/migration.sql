-- CreateEnum
CREATE TYPE "PlanRowKind" AS ENUM ('CHECK', 'TEXT', 'NUMBER');

-- CreateEnum
CREATE TYPE "PlanRowGroup" AS ENUM ('PRAYER', 'LESSON', 'SUBJECT', 'HABIT', 'TASK');

-- CreateEnum
CREATE TYPE "PlanRowCadence" AS ENUM ('DAILY', 'WEEKLY');

-- AlterTable (keeps each user's old Aladhan method, mapped to adhan-js names)
ALTER TABLE "user_preference" ADD COLUMN     "calcMethod" TEXT NOT NULL DEFAULT 'Egyptian';
UPDATE "user_preference" SET "calcMethod" = CASE "prayerCalcMethod"
  WHEN 1 THEN 'Karachi' WHEN 2 THEN 'NorthAmerica' WHEN 3 THEN 'MuslimWorldLeague'
  WHEN 4 THEN 'UmmAlQura' WHEN 5 THEN 'Egyptian' WHEN 8 THEN 'Dubai' WHEN 9 THEN 'Kuwait'
  WHEN 10 THEN 'Qatar' WHEN 11 THEN 'Singapore' WHEN 13 THEN 'Turkey' WHEN 7 THEN 'Tehran'
  ELSE 'Egyptian' END;
ALTER TABLE "user_preference" DROP COLUMN "prayerCalcMethod",
ADD COLUMN     "dailyFocusGoalMin" INTEGER NOT NULL DEFAULT 120,
ADD COLUMN     "madhab" TEXT NOT NULL DEFAULT 'Shafi',
ADD COLUMN     "prayerReminderMin" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "timezone" TEXT;

-- Android FCM tokens belonged to the removed Capacitor app.
DELETE FROM "push_subscription" WHERE "platform" = 'android' OR "p256dh" IS NULL OR "auth" IS NULL;

-- AlterTable
ALTER TABLE "push_subscription" DROP COLUMN "platform",
ALTER COLUMN "p256dh" SET NOT NULL,
ALTER COLUMN "auth" SET NOT NULL;

-- DropEnum
DROP TYPE "PushPlatform";

-- CreateTable
CREATE TABLE "plan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "emoji" TEXT,
    "color" TEXT NOT NULL DEFAULT 'blue',
    "startDate" DATE NOT NULL,
    "weeks" INTEGER NOT NULL DEFAULT 4,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_row" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "kind" "PlanRowKind" NOT NULL DEFAULT 'CHECK',
    "group" "PlanRowGroup" NOT NULL DEFAULT 'TASK',
    "cadence" "PlanRowCadence" NOT NULL DEFAULT 'DAILY',
    "target" DOUBLE PRECISION,
    "unit" TEXT,
    "weekdays" INTEGER NOT NULL DEFAULT 127,
    "prayer" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "plan_row_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_entry" (
    "id" TEXT NOT NULL,
    "rowId" TEXT NOT NULL,
    "slot" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_log" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plan_userId_archived_idx" ON "plan"("userId", "archived");

-- CreateIndex
CREATE UNIQUE INDEX "plan_id_userId_key" ON "plan"("id", "userId");

-- CreateIndex
CREATE INDEX "plan_row_planId_position_idx" ON "plan_row"("planId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "plan_entry_rowId_slot_key" ON "plan_entry"("rowId", "slot");

-- CreateIndex
CREATE INDEX "notification_log_sentAt_idx" ON "notification_log"("sentAt");

-- CreateIndex
CREATE UNIQUE INDEX "notification_log_userId_key_key" ON "notification_log"("userId", "key");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");

-- AddForeignKey
ALTER TABLE "plan" ADD CONSTRAINT "plan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_row" ADD CONSTRAINT "plan_row_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_entry" ADD CONSTRAINT "plan_entry_rowId_fkey" FOREIGN KEY ("rowId") REFERENCES "plan_row"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_log" ADD CONSTRAINT "notification_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

