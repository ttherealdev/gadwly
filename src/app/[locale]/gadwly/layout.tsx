import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { asLocale } from "@/i18n/routing";
import { requireSession } from "@/lib/require-session";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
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
      <div className="h-10 w-56 animate-pulse rounded-lg border-2 border-ink/20 bg-muted" />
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
    <SidebarProvider>
      <Suspense fallback={<div className="hidden w-64 shrink-0 md:block" />}>
        <AppSidebar />
      </Suspense>
      <SidebarInset className="min-w-0 bg-background">
        <Suspense fallback={<div className="h-16 border-b-[2.5px] border-ink" />}>
          <Topbar />
        </Suspense>
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-12 lg:pt-8">
          <Suspense fallback={<PageFallback />}>
            <AuthGate locale={locale}>{children}</AuthGate>
          </Suspense>
        </div>
      </SidebarInset>
      <Suspense>
        <BottomNav />
      </Suspense>
    </SidebarProvider>
  );
}
