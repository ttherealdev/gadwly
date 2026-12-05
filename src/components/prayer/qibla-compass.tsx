"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getQibla } from "@/shared/prayer";

type OrientationEvt = DeviceOrientationEvent & { webkitCompassHeading?: number };

/** Qibla bearing; on phones with a compass the dial rotates live with the device. */
export function QiblaCompass({ latitude, longitude }: { latitude: number; longitude: number }) {
  const t = useTranslations("prayer");
  const bearing = getQibla(latitude, longitude);
  const [heading, setHeading] = useState<number | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!live) return;
    const on = (e: OrientationEvt) => {
      const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
      if (h != null) setHeading(h);
    };
    const evt = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(evt, on as EventListener, true);
    return () => window.removeEventListener(evt, on as EventListener, true);
  }, [live]);

  async function enable() {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof D.requestPermission === "function") {
      const res = await D.requestPermission().catch(() => "denied");
      if (res !== "granted") return;
    }
    setLive(true);
  }

  const dial = heading != null ? -heading : 0;
  const aligned = heading != null && Math.abs(((bearing - heading + 540) % 360) - 180) < 5;

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-52">
        <div className="absolute inset-0 rounded-full border-4 border-border bg-gradient-to-b from-card to-muted shadow-inner transition-transform duration-300" style={{ transform: `rotate(${dial}deg)` }}>
          {["N", "E", "S", "W"].map((d, i) => (
            <span
              key={d}
              className="absolute left-1/2 top-1/2 text-xs font-bold text-muted-foreground"
              style={{ transform: `translate(-50%,-50%) rotate(${i * 90}deg) translateY(-88px) rotate(${-i * 90}deg)` }}
            >
              {d}
            </span>
          ))}
          <div className="absolute left-1/2 top-1/2 h-[42%] w-1.5 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-prayer" style={{ transform: `translate(-50%,-100%) rotate(${bearing}deg)` }}>
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xl">🕋</span>
          </div>
        </div>
        <div className={`absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-card ${aligned ? "bg-success" : "bg-foreground"}`} />
      </div>
      <p className="mt-4 text-sm">
        {t("qiblaBearing")} <span className="tabular font-bold" dir="ltr">{bearing.toFixed(1)}°</span>
      </p>
      {!live ? (
        <Button variant="outline" size="sm" className="mt-3" onClick={enable}>
          <Compass /> {t("liveCompass")}
        </Button>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">{heading == null ? t("compassUnavailable") : aligned ? t("facingQibla") : t("rotatePhone")}</p>
      )}
    </div>
  );
}
