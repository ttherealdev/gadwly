import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Cairo, Inter, Lalezar } from "next/font/google";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";
import { TRPCReactProvider } from "@/components/providers/trpc-provider";
import { themeScript } from "@/components/theme/theme";
import "./globals.css";

const arabic = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-arabic",
  display: "swap",
});
const display = Lalezar({ subsets: ["arabic", "latin"], weight: "400", variable: "--font-display-face", display: "swap" });
const latin = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "ar" | "en", namespace: "meta" });
  const name = t("name");
  return {
    title: { default: name, template: `%s · ${name}` },
    description: t("description"),
    applicationName: name,
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    alternates: { canonical: locale === "ar" ? "/" : "/en", languages: { ar: "/", en: "/en" } },
    openGraph: { title: name, description: t("description"), locale: locale === "ar" ? "ar_EG" : "en_US", type: "website" },
    manifest: "/manifest.json",
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, statusBarStyle: "default", title: name },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdf3d8" },
    { media: "(prefers-color-scheme: dark)", color: "#141311" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={`${arabic.variable} ${latin.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <NextIntlClientProvider>
          <TRPCReactProvider>
            {children}
            <Toaster
              position={dir === "rtl" ? "top-left" : "top-right"}
              dir={dir}
              richColors
              closeButton
              toastOptions={{ className: "font-sans rounded-2xl" }}
            />
          </TRPCReactProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
