"use client";

import { useEffect } from "react";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";

/** Background chores for signed-in pages: SW registration + keeping the stored time zone current. */
export function AppEffects() {
  const { data: prefs } = usePreferences();
  const { mutate } = useUpdatePreferences();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((e) => console.error("[sw]", e));
    }
  }, []);

  useEffect(() => {
    if (!prefs) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && prefs.timezone !== tz) mutate({ timezone: tz });
  }, [prefs, mutate]);

  return null;
}
