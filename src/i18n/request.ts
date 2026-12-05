import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    // Shared formats so dates/numbers look the same everywhere.
    formats: {
      dateTime: {
        short: { day: "numeric", month: "short" },
        long: { weekday: "long", day: "numeric", month: "long" },
        full: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
        time: { hour: "numeric", minute: "2-digit" },
      },
      number: { percent: { style: "percent", maximumFractionDigits: 0 } },
    },
    onError(error) {
      if (process.env.NODE_ENV !== "production") console.warn("[i18n]", error.message);
    },
    getMessageFallback({ namespace, key }) {
      return [namespace, key].filter(Boolean).join(".");
    },
  };
});
