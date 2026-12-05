"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Crosshair, Loader2, MapPin, Search } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdatePreferences } from "@/hooks/use-preferences";
import { CITIES } from "@/shared/cities";
import type { CalcMethod } from "@/shared/prayer";

type GeoError = "insecure" | "unsupported" | "denied" | "timeout" | "unavailable";

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) return reject("insecure" satisfies GeoError);
    if (!("geolocation" in navigator)) return reject("unsupported" satisfies GeoError);
    navigator.geolocation.getCurrentPosition(
      resolve,
      (err) =>
        reject((err.code === err.PERMISSION_DENIED ? "denied" : err.code === err.TIMEOUT ? "timeout" : "unavailable") satisfies GeoError),
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 3_600_000 },
    );
  });
}

/** Nearest known city, for a friendly label after a GPS fix. */
function nearestCity(lat: number, lon: number) {
  let best = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = (c.lat - lat) ** 2 + ((c.lon - lon) * Math.cos((lat * Math.PI) / 180)) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return Math.sqrt(bestD) < 0.6 ? best : null; // ~60 km
}

export function LocationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const t = useTranslations("location");
  const locale = useLocale() as "ar" | "en";
  const update = useUpdatePreferences();
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? CITIES.filter((c) => c.ar.includes(q) || c.en.toLowerCase().includes(q)) : CITIES;
  }, [query]);

  async function useGps() {
    setLocating(true);
    try {
      const pos = await getPosition();
      const { latitude, longitude } = pos.coords;
      const near = nearestCity(latitude, longitude);
      await update.mutateAsync({
        latitude,
        longitude,
        cityLabel: near ? near[locale] : t("myLocation"),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        ...(near ? { calcMethod: near.method as CalcMethod } : {}),
      });
      toast.success(t("saved"));
      onOpenChange(false);
    } catch (e) {
      toast.error(t(`errors.${typeof e === "string" ? (e as GeoError) : "unavailable"}`));
    } finally {
      setLocating(false);
    }
  }

  async function pick(id: string) {
    const c = CITIES.find((x) => x.id === id)!;
    await update.mutateAsync({
      latitude: c.lat,
      longitude: c.lon,
      cityLabel: c[locale],
      timezone: c.tz,
      calcMethod: c.method as CalcMethod,
    });
    toast.success(t("saved"));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <Button variant="prayer" size="lg" className="w-full" onClick={useGps} disabled={locating}>
          {locating ? <Loader2 className="animate-spin" /> : <Crosshair />}
          {locating ? t("locating") : t("useGps")}
        </Button>

        <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          {t("orPickCity")}
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search")} className="ps-9" />
        </div>
        <ul className="mt-3 max-h-64 space-y-0.5 overflow-y-auto">
          {filtered.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => pick(c.id)}
                disabled={update.isPending}
                className="flex w-full items-center gap-3 rounded-md border-2 border-transparent px-3 py-2.5 text-start text-sm transition-colors hover:border-ink hover:bg-secondary"
              >
                <MapPin className="size-4 text-prayer" />
                <span className="font-black">{c[locale]}</span>
                <span className="ms-auto text-xs text-muted-foreground">{locale === "ar" ? c.en : c.ar}</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">{t("noResults")}</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
