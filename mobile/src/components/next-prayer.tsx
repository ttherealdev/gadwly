import { View } from "react-native";
import { MoonStar } from "lucide-react-native";
import { Txt, mono } from "./ui";
import { useI18n } from "~/lib/i18n";
import { usePrayer } from "~/lib/hooks";
import { formatClock, formatHijri } from "@shared/prayer";

function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function NextPrayerHero({ big }: { big?: boolean }) {
  const { t, lang } = useI18n();
  const { next, now } = usePrayer();
  if (!next) return null;
  return (
    <View style={{ backgroundColor: "#0c8f87", borderRadius: 24, padding: big ? 24 : 18, overflow: "hidden" }}>
      <View style={{ position: "absolute", end: -20, top: -20, opacity: 0.12 }}>
        <MoonStar size={big ? 160 : 110} color="#fff" />
      </View>
      <Txt size={13} color="rgba(255,255,255,0.85)">
        {t("prayer.next")} · {formatHijri(now, lang)}
      </Txt>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 4 }}>
        <Txt weight="bold" size={big ? 36 : 26} color="#fff">
          {t(`prayers.${next.key}` as never)}
        </Txt>
        <Txt weight="medium" size={16} color="rgba(255,255,255,0.9)">
          {formatClock(next.at, lang)}
        </Txt>
      </View>
      <Txt weight="bold" size={big ? 48 : 32} color="#fff" style={[mono, { marginTop: 6, textAlign: "left" }]}>
        {countdown(next.at.getTime() - now.getTime())}
      </Txt>
      <Txt size={12} color="rgba(255,255,255,0.8)">
        {t("prayer.remaining")}
      </Txt>
    </View>
  );
}
