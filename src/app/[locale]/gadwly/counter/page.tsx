import { redirect } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";

// Old URL — the timer now lives at /gadwly/focus.
export default async function CounterRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  redirect({ href: "/gadwly/focus", locale });
}
