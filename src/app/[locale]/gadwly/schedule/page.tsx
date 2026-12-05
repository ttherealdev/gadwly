import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { asLocale } from "@/i18n/routing";
import { ScheduleTable } from "@/components/schedule/schedule-table";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  return { title: (await getTranslations({ locale, namespace: "nav" }))("timetable") };
}

export default async function SchedulePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  return (
    <Suspense>
      <ScheduleTable />
    </Suspense>
  );
}
