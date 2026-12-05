import { setRequestLocale } from "next-intl/server";
import { asLocale } from "@/i18n/routing";
import { requireSession } from "@/lib/require-session";
import { Greeting } from "@/components/dashboard/greeting";
import { TodayChecklist } from "@/components/dashboard/today-checklist";
import { AttendancePrompt } from "@/components/dashboard/attendance-prompt";
import { FocusWidget, NextExamWidget, PrayerWidget, TodayTimetable } from "@/components/dashboard/widgets";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const session = await requireSession(locale);
  const first = session.user.name?.split(" ")[0] ?? "";

  return (
    <>
      <Greeting name={first} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <AttendancePrompt />
          <TodayChecklist />
          <div className="grid gap-5 sm:grid-cols-2">
            <FocusWidget />
            <NextExamWidget />
          </div>
        </div>
        <div className="space-y-5">
          <PrayerWidget />
          <TodayTimetable />
        </div>
      </div>
    </>
  );
}
