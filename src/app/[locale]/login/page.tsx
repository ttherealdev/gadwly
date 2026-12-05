import { Suspense } from "react";
import { Check, ListChecks, MoonStar, Timer } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { preconnect } from "react-dom";
import { Link, redirect } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { getSession } from "@/lib/require-session";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { LogoMark } from "@/components/shell/logo";
import { GoogleLoginButton } from "./google-login-button";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const locale = asLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("metaTitle") };
}

const FEATURES = [
  { icon: ListChecks, key: "featurePlanner" },
  { icon: MoonStar, key: "featurePrayer" },
  { icon: Timer, key: "featureFocus" },
] as const;

export default function LoginPage(props: Props) {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ params, searchParams }: Props) {
  const [{ locale: raw }, { next, error }] = await Promise.all([params, searchParams]);
  const locale = asLocale(raw);
  setRequestLocale(locale);
  preconnect("https://accounts.google.com");

  const [session, t] = await Promise.all([getSession(), getTranslations("auth")]);
  const home = locale === "ar" ? "/gadwly" : `/${locale}/gadwly`;
  const target = safeRedirectPath(next, home);
  if (session) redirect({ href: "/gadwly", locale });

  const otherLocale = locale === "ar" ? "en" : "ar";

  return (
    <main className="relative grid min-h-dvh lg:grid-cols-2">
      {/* Brand side */}
      <section className="relative isolate hidden overflow-hidden border-s-[3px] border-ink bg-primary p-12 text-night lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute inset-0 -z-10 [background-image:radial-gradient(var(--ink)_1.2px,transparent_1.2px)] [background-size:22px_22px] opacity-15" />
        <div className="flex items-center gap-3">
          <LogoMark className="size-12 rounded-lg border-[2.5px] border-ink shadow-brutal-sm" />
          <span className="font-display text-3xl">{t("brand")}</span>
        </div>

        <div className="max-w-lg">
          <h2 className="text-6xl leading-[1.2]">{t("heroTitle")}</h2>
          <p className="mt-5 text-lg font-bold leading-8 text-night/80">{t("heroDescription")}</p>

          {/* Mini planner preview */}
          <div className="mt-10 rounded-xl border-[2.5px] border-ink bg-card p-5 shadow-brutal-lg">
            <div className="mb-3 flex justify-between text-xs font-black text-muted-foreground">
              <span>{t("previewWeek")}</span>
              <span dir="ltr">5 / 7</span>
            </div>
            {[t("previewFajr"), t("previewStudy"), t("previewQuran")].map((label, r) => (
              <div key={label} className="flex items-center gap-3 py-1.5">
                <span className="w-28 truncate text-sm font-black">{label}</span>
                <div className="flex flex-1 justify-between">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span
                      key={i}
                      className={`grid size-7 place-items-center rounded-md border-2 border-ink ${(i + r) % 4 !== 3 && i < 5 ? "bg-success" : "bg-card"}`}
                    >
                      {(i + r) % 4 !== 3 && i < 5 && <Check className="size-4" strokeWidth={3} />}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <ul className="flex flex-wrap gap-3 text-sm font-black">
          {FEATURES.map(({ icon: Icon, key }) => (
            <li key={key} className="flex items-center gap-2 rounded-md border-2 border-ink bg-card px-3 py-1.5 shadow-brutal-sm">
              <Icon className="size-4" />
              {t(key)}
            </li>
          ))}
        </ul>
      </section>

      {/* Form side */}
      <section className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 lg:invisible">
            <LogoMark className="size-9" />
            <span className="font-display text-2xl">{t("brand")}</span>
          </div>
          <Link
            href="/login"
            locale={otherLocale}
            className="rounded-md border-2 border-ink bg-card px-3 py-1.5 text-sm font-black shadow-brutal-sm brutal-press hover:bg-secondary"
          >
            {otherLocale === "en" ? "English" : "العربية"}
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <div className="mb-8 grid size-16 place-items-center rounded-xl border-2 border-ink bg-secondary shadow-brutal-sm lg:hidden">
            <LogoMark className="size-11" />
          </div>
          <h1 className="text-5xl leading-tight sm:text-6xl">{t("welcome")}</h1>
          <p className="mt-3 font-semibold leading-7 text-muted-foreground">{t("subtitle")}</p>

          <div className="mt-10">
            <GoogleLoginButton
              callbackURL={target}
              initialError={Boolean(error)}
              labels={{ idle: t("continueWithGoogle"), pending: t("redirecting"), error: t("signInFailed") }}
            />
          </div>

          <ul className="mt-10 space-y-3 lg:hidden">
            {FEATURES.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-center gap-3 text-sm">
                <span className="grid size-9 place-items-center rounded-md border-2 border-ink bg-secondary shadow-brutal-sm">
                  <Icon className="size-4" />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto max-w-sm text-center text-xs leading-6 text-muted-foreground">{t("notice")}</p>
      </section>
    </main>
  );
}
