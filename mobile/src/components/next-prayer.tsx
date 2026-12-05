import { View } from "react-native";
import { MoonStar } from "lucide-react-native";
import { BrutalBox, Tag, Txt, mono } from "./ui";
import { useI18n } from "~/lib/i18n";
import { usePrayer } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { formatClock, formatHijri } from "@shared/prayer";

function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

/** Brutalist next-prayer card: flat blue panel, black countdown chip with yellow digits. */
export function NextPrayerHero({ big }: { big?: boolean }) {
  const { t, lang } = useI18n();
  const { next, now } = usePrayer();
  const c = useColors();
  if (!next) return null;
  return (
    <BrutalBox bg={c.prayer} shadow={big ? 6 : 4} style={{ padding: big ? 22 : 16, overflow: "hidden" }}>
      <View style={{ position: "absolute", end: -20, top: -20, opacity: 0.18 }}>
        <MoonStar size={big ? 160 : 110} color="#fff" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Tag bg="#fff">{t("prayer.next")}</Tag>
        <Txt size={12} weight="semibold" color="rgba(255,255,255,0.92)">
          {formatHijri(now, lang)}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 6 }}>
        <Txt weight="display" size={big ? 50 : 38} color="#fff">
          {t(`prayers.${next.key}` as never)}
        </Txt>
        <Txt weight="bold" size={16} color="#fff">
          {formatClock(next.at, lang)}
        </Txt>
      </View>
      <View style={{ alignSelf: "flex-start", marginTop: 4, backgroundColor: "#0b0b0b", borderRadius: 8, paddingHorizontal: 10 }}>
        <Txt weight="bold" size={big ? 40 : 30} color={c.secondary} style={mono}>
          {countdown(next.at.getTime() - now.getTime())}
        </Txt>
      </View>
      <Txt size={12} weight="semibold" color="rgba(255,255,255,0.92)" style={{ marginTop: 6 }}>
        {t("prayer.remaining")}
      </Txt>
    </BrutalBox>
  );
}
