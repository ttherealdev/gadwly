import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Clock, Flame, ListChecks, Target, type LucideIcon } from "lucide-react-native";
import { BrutalBox, Card, PageHeader, ProgressBar, Screen, SectionTitle, Txt } from "~/components/ui";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { toYmd } from "~/lib/hooks";
import { useColors } from "~/lib/theme";

function fmtMin(n: number, lang: string) {
  const h = Math.floor(n / 60);
  const m = n % 60;
  return lang === "ar" ? `${h ? `${h} س ` : ""}${m} د` : `${h ? `${h}h ` : ""}${m}m`;
}

function Tile({ icon: Icon, label, value, bg }: { icon: LucideIcon; label: string; value: string; bg: string }) {
  return (
    <BrutalBox bg={bg} style={{ width: "47%", flexGrow: 1, padding: 14, gap: 8 }}>
      <Icon size={22} color="#0b0b0b" />
      <Txt weight="display" size={28} color="#0b0b0b">{value}</Txt>
      <Txt weight="bold" size={12} color="#0b0b0b">{label}</Txt>
    </BrutalBox>
  );
}

export default function Stats() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const stats = useQuery(trpc.pomodoro.stats.queryOptions({ tzOffset: new Date().getTimezoneOffset() }));
  const plans = useQuery(trpc.planner.list.queryOptions({ today: toYmd(new Date()), archived: false }));
  const days = stats.data?.days ?? [];
  const max = Math.max(30, ...days.map((d) => d.minutes));
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].minutes > 0) streak++;
    else if (i !== days.length - 1) break;
  }
  const wd = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", { weekday: "narrow" });
  const weekDone = plans.data?.reduce((a, p) => a + p.thisWeek.done, 0) ?? 0;
  const weekTotal = plans.data?.reduce((a, p) => a + p.thisWeek.total, 0) ?? 0;

  return (
    <Screen
      refreshing={stats.isRefetching}
      onRefresh={() => {
        void stats.refetch();
        void plans.refetch();
      }}
    >
      <PageHeader title={t("stats.title")} back />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
        <Tile icon={Clock} label={t("stats.week")} value={fmtMin(stats.data?.weekMinutes ?? 0, lang)} bg="#ff5c39" />
        <Tile icon={Target} label={t("stats.today")} value={fmtMin(stats.data?.todayMinutes ?? 0, lang)} bg="#2fd48a" />
        <Tile icon={Flame} label={t("stats.streak")} value={String(streak)} bg="#ffe14d" />
        <Tile icon={ListChecks} label={t("stats.plans")} value={weekTotal ? `${Math.round((weekDone / weekTotal) * 100)}%` : "–"} bg="#cbbcff" />
      </View>

      <Card>
        <SectionTitle>{t("stats.chart")}</SectionTitle>
        <View style={{ flexDirection: "row", alignItems: "flex-end", height: 160, gap: 8, marginTop: 6 }}>
          {days.map((d) => {
            const h = Math.max(4, (d.minutes / max) * 130);
            return (
              <View key={d.date} style={{ flex: 1, alignItems: "center", gap: 6 }}>
                <Txt size={10} weight="bold" muted>{d.minutes || ""}</Txt>
                <View style={{ width: "100%", height: h, backgroundColor: d.minutes ? c.primary : c.mutedBg, borderWidth: 2, borderColor: c.ink, borderRadius: 4 }} />
                <Txt size={11} weight="bold">{wd.format(new Date(d.date))}</Txt>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle>{t("stats.top")}</SectionTitle>
        {!stats.data?.topLabels.length ? (
          <Txt muted>{t("stats.none")}</Txt>
        ) : (
          stats.data.topLabels.map((l) => (
            <View key={l.label} style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Txt weight="bold">{l.label}</Txt>
                <Txt muted weight="semibold">{fmtMin(l.minutes, lang)}</Txt>
              </View>
              <ProgressBar value={l.minutes / stats.data!.topLabels[0].minutes} />
            </View>
          ))
        )}
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle>{t("stats.plans")}</SectionTitle>
        {(plans.data ?? []).map((p) => (
          <Pressable key={p.id} onPress={() => router.push(`/plan/${p.id}`)} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt weight="bold">{p.emoji} {p.title}</Txt>
              <Txt muted weight="semibold">{p.overall.total ? Math.round((p.overall.done / p.overall.total) * 100) : 0}%</Txt>
            </View>
            <ProgressBar value={p.overall.total ? p.overall.done / p.overall.total : 0} color={c.success} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}
