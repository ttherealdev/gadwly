import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { asLocale } from "@/i18n/routing";
import { requireSession } from "@/lib/require-session";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { BottomNav } from "@/components/shell/bottom-nav";
import { AppEffects } from "@/components/shell/app-effects";
import { AdhanPlayer } from "@/components/prayer/adhan-player";

/** Streams the page only after the session check; the shell around it is static. */
async function AuthGate({ locale, children }: { locale: string; children: React.ReactNode }) {
  await requireSession(locale);
  return (
    <>
      {children}
      <AppEffects />
      <AdhanPlayer />
    </>
  );
}

function PageFallback() {
  return (
    <div className="space-y-5" aria-busy>
      <div className="h-9 w-56 animate-pulse rounded-xl bg-muted" />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);

  return (
    <div className="flex min-h-dvh">
      <Suspense fallback={<aside className="hidden h-dvh w-64 shrink-0 border-e border-border bg-sidebar lg:block" />}>
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div className="h-16 border-b border-border/70" />}>
          <Topbar />
        </Suspense>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 sm:px-6 lg:pt-8 lg:pb-10">
          <Suspense fallback={<PageFallback />}>
            <AuthGate locale={locale}>{children}</AuthGate>
          </Suspense>
        </main>
      </div>
      <Suspense>
        <BottomNav />
      </Suspense>
    </div>
  );
}
