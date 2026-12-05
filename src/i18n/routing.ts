import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Arabic lives at "/", English at "/en". Arabic is always the default —
  // we don't redirect based on the browser's Accept-Language; the user's
  // explicit choice is remembered in the NEXT_LOCALE cookie.
  localePrefix: "as-needed",
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];

/** Route params are typed as `string` by Next; narrow (the proxy already rejects unknown locales). */
export function asLocale(l: string): AppLocale {
  return (routing.locales as readonly string[]).includes(l) ? (l as AppLocale) : routing.defaultLocale;
}
