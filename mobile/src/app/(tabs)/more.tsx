import { Image, Linking, Pressable, View } from "react-native";
import { router, type Href } from "expo-router";
import { BarChart3, CalendarClock, ExternalLink, GraduationCap, Settings, type LucideIcon } from "lucide-react-native";
import { BrutalBox, Card, PageHeader, Screen, Segmented, Txt } from "~/components/ui";
import { authClient } from "~/lib/auth";
import { useI18n, type TKey } from "~/lib/i18n";
import { useColors } from "~/lib/theme";
import { useThemeMode, type ThemeMode } from "~/lib/theme-mode";
import { API_URL } from "~/lib/config";

const TILES: { href: Href; icon: LucideIcon; title: TKey; hint: TKey; bg: string }[] = [
  { href: "/schedule", icon: CalendarClock, title: "more.timetable", hint: "more.timetableHint", bg: "#cbbcff" },
  { href: "/exams", icon: GraduationCap, title: "more.exams", hint: "more.examsHint", bg: "#ffe14d" },
  { href: "/stats", icon: BarChart3, title: "more.stats", hint: "more.statsHint", bg: "#2fd48a" },
  { href: "/settings", icon: Settings, title: "more.settings", hint: "more.settingsHint", bg: "#ff5c39" },
];

/** Hub for everything that doesn't fit in the dock. */
export default function More() {
  const { t } = useI18n();
  const c = useColors();
  const { mode, setMode } = useThemeMode();
  const { data: session } = authClient.useSession();

  return (
    <Screen>
      <PageHeader title={t("more.title")} />

      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {session?.user.image ? (
          <Image source={{ uri: session.user.image }} style={{ width: 52, height: 52, borderRadius: 10, borderWidth: 2.5, borderColor: c.ink }} />
        ) : (
          <View style={{ width: 52, height: 52, borderRadius: 10, borderWidth: 2.5, borderColor: c.ink, backgroundColor: c.secondary }} />
        )}
        <View style={{ flex: 1 }}>
          <Txt weight="bold" size={17} numberOfLines={1}>{session?.user.name}</Txt>
          <Txt muted size={13} numberOfLines={1}>{session?.user.email}</Txt>
        </View>
      </Card>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
        {TILES.map(({ href, icon: Icon, title, hint, bg }) => (
          <Pressable key={title} onPress={() => router.push(href)} style={{ width: "47%", flexGrow: 1 }}>
            {({ pressed }) => (
              <BrutalBox bg={bg} pressed={pressed} style={{ padding: 16, minHeight: 128, justifyContent: "space-between" }}>
                <View style={{ width: 40, height: 40, borderRadius: 8, borderWidth: 2, borderColor: "#0b0b0b", backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={22} color="#0b0b0b" />
                </View>
                <View>
                  <Txt weight="display" size={22} color="#0b0b0b">{t(title)}</Txt>
                  <Txt size={12} weight="semibold" color="#0b0b0bcc">{t(hint)}</Txt>
                </View>
              </BrutalBox>
            )}
          </Pressable>
        ))}
      </View>

      <Card style={{ gap: 10 }}>
        <Txt weight="display" size={22}>{t("more.appearance")}</Txt>
        <Segmented<ThemeMode>
          value={mode}
          onChange={setMode}
          options={[
            { value: "light", label: t("theme.light") },
            { value: "dark", label: t("theme.dark") },
            { value: "system", label: t("theme.system") },
          ]}
        />
      </Card>

      <Pressable onPress={() => Linking.openURL(API_URL)}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, padding: 8 }}>
          <ExternalLink size={14} color={c.muted} />
          <Txt muted weight="bold" size={13}>{t("more.website")}</Txt>
        </View>
      </Pressable>
    </Screen>
  );
}
