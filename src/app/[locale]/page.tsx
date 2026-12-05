import { Suspense } from "react";
import { redirect } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { getSession } from "@/lib/require-session";

async function Redirector({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  const session = await getSession();
  redirect({ href: session ? "/gadwly" : "/login", locale });
  return null;
}

export default function RootPage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense>
      <Redirector params={params} />
    </Suspense>
  );
}
