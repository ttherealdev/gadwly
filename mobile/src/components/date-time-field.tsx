import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { CalendarDays, Clock } from "lucide-react-native";
import { BrutalBox, Txt } from "./ui";
import { useI18n } from "~/lib/i18n";
import { radius, useColors } from "~/lib/theme";

/** "HH:mm" <-> Date helpers for time-only values. */
export function hhmmToDate(v: string) {
  const [h, m] = v.split(":").map(Number);
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}
export function dateToHhmm(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/**
 * Tap to pick a time or date with the OS picker (localized by the system):
 * a dialog on Android, inline spinner on iOS.
 */
export function DateTimeField({
  label,
  value,
  onChange,
  mode,
}: {
  label: string;
  value: Date;
  onChange: (d: Date) => void;
  mode: "time" | "date";
}) {
  const { lang } = useI18n();
  const c = useColors();
  const [open, setOpen] = useState(false);
  const L = lang === "ar" ? "ar" : "en-US";
  const text =
    mode === "time"
      ? new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(value)
      : new Intl.DateTimeFormat(L, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(value);
  const Icon = mode === "time" ? Clock : CalendarDays;

  return (
    <View style={{ gap: 6, flex: 1 }}>
      <Txt weight="bold" size={13}>{label}</Txt>
      <Pressable onPress={() => setOpen((o) => !o)}>
        {({ pressed }) => (
          <BrutalBox shadow={2} r={radius.md} pressed={pressed} style={{ height: 48, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 }}>
            <Icon size={18} color={c.muted} />
            <Txt weight="bold" size={15}>{text}</Txt>
          </BrutalBox>
        )}
      </Pressable>
      {open && (
        <DateTimePicker
          value={value}
          mode={mode}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          locale={L}
          onChange={(e, d) => {
            if (Platform.OS !== "ios") setOpen(false);
            if (e.type === "set" && d) onChange(d);
          }}
        />
      )}
    </View>
  );
}
