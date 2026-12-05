import { Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Building2, CloudRain, Coffee, Flame, Sparkles, TrainFront, Trees, Waves, type LucideIcon } from "lucide-react-native";
import { Card, SectionTitle, Txt } from "./ui";
import { useAmbient, SOUND_NAMES, type SoundName } from "~/lib/ambient";
import { useI18n } from "~/lib/i18n";
import { radius, useColors } from "~/lib/theme";

const ICON: Record<SoundName, LucideIcon> = {
  rain: CloudRain,
  fire: Flame,
  river: Waves,
  coffee: Coffee,
  transport: TrainFront,
  nature: Trees,
  city: Building2,
  space: Sparkles,
};
const BG: Record<SoundName, string> = {
  rain: "#4d7cff",
  fire: "#ff5c39",
  river: "#5ce1e6",
  coffee: "#d4a373",
  transport: "#ffe14d",
  nature: "#2fd48a",
  city: "#cbbcff",
  space: "#0b0b0b",
};
const LEVELS = [20, 40, 60, 80, 100];

/** Mixable ambient sounds: tap a tile to play, tap the bars to set its volume. */
export function SoundsCard() {
  const { t } = useI18n();
  const c = useColors();
  const a = useAmbient();

  return (
    <Card style={{ gap: 10 }}>
      <SectionTitle>{t("focus.sounds")}</SectionTitle>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {SOUND_NAMES.map((n) => {
          const on = a.enabled[n];
          const Icon = ICON[n];
          const fg = n === "space" ? "#ffe14d" : n === "rain" ? "#fff" : "#0b0b0b";
          return (
            <View
              key={n}
              style={{
                width: "47%",
                flexGrow: 1,
                borderRadius: radius.md,
                borderWidth: 2,
                borderColor: on ? c.ink : c.ink + "40",
                backgroundColor: on ? BG[n] : c.card,
                overflow: "hidden",
              }}
            >
              <Pressable
                onPress={() => {
                  void Haptics.selectionAsync();
                  a.toggle(n);
                }}
                style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 11 }}
              >
                <Icon size={18} color={on ? fg : c.text} />
                <Txt weight="bold" size={14} color={on ? fg : c.text}>{t(`focus.soundNames.${n}`)}</Txt>
              </Pressable>
              {on && (
                <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, paddingHorizontal: 12, paddingBottom: 10 }}>
                  {LEVELS.map((lv, i) => (
                    <Pressable
                      key={lv}
                      hitSlop={4}
                      onPress={() => {
                        void Haptics.selectionAsync();
                        a.setVolume(n, lv);
                      }}
                      style={{
                        flex: 1,
                        height: 8 + i * 4,
                        borderRadius: 2,
                        borderWidth: 1.5,
                        borderColor: fg,
                        backgroundColor: a.volume[n] >= lv ? fg : "transparent",
                      }}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
      <Txt muted size={12}>{t("focus.soundsHint")}</Txt>
    </Card>
  );
}
