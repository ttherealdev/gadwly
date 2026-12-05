import { Pressable, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { CalendarCheck, CalendarClock, Check, GraduationCap, Play, X } from "lucide-react-native";
import { BrutalBox, Button, Card, ProgressBar, Screen, SectionTitle, Tag, Txt } from "~/components/ui";
import { PlanCell } from "~/components/plan-cell";
import { NextPrayerHero } from "~/components/next-prayer";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { authClient } from "~/lib/auth";
import { toYmd, useNow, usePrayer, usePrefs } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { formatClock, type PrayerKey } from "@shared/prayer";
import { isFilled } from "@shared/planner";

const DAY_KEYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export default function Today() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const now = useNow(60_000);
  const { data: session } = authClient.useSession();
  const { times, settings } = usePrayer();
  const prefs = usePrefs();
  const today = toYmd(now);
  const key = trpc.planner.today.queryKey({ today });
  const plan = useQuery(trpc.planner.today.queryOptions({ today }));
  const stats = useQuery(trpc.pomodoro.stats.queryOptions({ tzOffset: new Date().getTimezoneOffset() }));
  const schedule = useQuery(trpc.schedule.list.queryOptions());
  const exams = useQuery(trpc.exams.list.queryOptions());
  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, value }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) => old?.map((p) => ({ ...p, rows: p.rows.map((r) => (r.id === rowId ? { ...r, value } : r)) })));
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () => qc.invalidateQueries({ queryKey: trpc.planner.pathKey() }),
    }),
  );

  const h = now.getHours();
  const greet = h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  const rows = plan.data?.flatMap((p) => p.rows.map((r) => ({ ...r, plan: p }))) ?? [];
  const done = rows.filter((r) => isFilled(r.kind, r.value, r.target)).length;
  const goal = prefs.data?.dailyFocusGoalMin ?? 120;
  const mins = stats.data?.todayMinutes ?? 0;
  const nowMin = h * 60 + now.getMinutes();
  // Linked classes that already ended today and haven't been answered.
  const pending = rows.filter((r) => r.kind === "CHECK" && r.scheduleKey && r.time && r.value == null && toMin(r.time.endTime) <= nowMin);
  const classes = (schedule.data ?? []).filter((i) => i.day === DAY_KEYS[now.getDay()]);
  const nextExam = (exams.data ?? []).find((e) => e.targetDate.getTime() > now.getTime());
  const examDays = nextExam ? Math.ceil((nextExam.targetDate.getTime() - now.getTime()) / 86_400_000) : 0;
  const L = lang === "ar" ? "ar" : "en-US";
  const fmtT = (hhmm: string) => {
    const d = new Date();
    d.setHours(Math.floor(toMin(hhmm) / 60), toMin(hhmm) % 60, 0, 0);
    return new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(d);
  };

  return (
    <Screen
      refreshing={plan.isRefetching}
      onRefresh={() => {
        void plan.refetch();
        void stats.refetch();
        void prefs.refetch();
        void schedule.refetch();
        void exams.refetch();
      }}
    >
      <View>
        <Txt weight="display" size={34}>
          {t(`greet.${greet}` as never)}، {session?.user.name?.split(" ")[0]}
        </Txt>
        <Txt muted weight="semibold">{new Intl.DateTimeFormat(L, { weekday: "long", day: "numeric", month: "long" }).format(now)}</Txt>
      </View>

      {settings ? (
        <NextPrayerHero />
      ) : (
        <Card style={{ gap: 10 }}>
          <Txt weight="bold">{t("prayer.needLocation")}</Txt>
          <Button title={t("prayer.setLocation")} variant="prayer" onPress={() => router.push("/settings")} />
        </Card>
      )}

      {pending.length > 0 && (
        <Card tone={c.secondary} style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <CalendarCheck size={22} color={c.night} />
            <Txt weight="display" size={24} color={c.night}>{t("attendance.title")}</Txt>
          </View>
          {pending.map((r) => (
            <BrutalBox key={r.id} shadow={2} style={{ padding: 12, gap: 10 }}>
              <View>
                <Txt weight="bold">{r.label}</Txt>
                <Txt size={12} muted weight="semibold">{fmtT(r.time!.startTime)} – {fmtT(r.time!.endTime)} · {r.plan.title}</Txt>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Button title={t("attendance.yes")} size="sm" variant="success" style={{ flex: 1 }} icon={<Check size={16} color={c.night} />} onPress={() => setEntry.mutate({ rowId: r.id, slot: r.slot, value: "1" })} />
                <Button title={t("attendance.no")} size="sm" variant="danger" style={{ flex: 1 }} icon={<X size={16} color={c.night} />} onPress={() => setEntry.mutate({ rowId: r.id, slot: r.slot, value: "0" })} />
              </View>
            </BrutalBox>
          ))}
        </Card>
      )}

      <Card>
        <SectionTitle right={rows.length ? <Tag>{t("today.done", { done, total: rows.length })}</Tag> : null}>{t("today.plan")}</SectionTitle>
        {rows.length > 0 && <ProgressBar value={done / rows.length} color={c.success} style={{ marginBottom: 8 }} />}
        {plan.isLoading ? (
          <Txt muted>{t("common.loading")}</Txt>
        ) : rows.length === 0 ? (
          <View style={{ gap: 10 }}>
            <Txt muted>{plan.data?.length ? t("today.empty") : t("today.noPlans")}</Txt>
            {!plan.data?.length && <Button title={t("planner.newPlan")} onPress={() => router.navigate("/(tabs)/planner")} />}
          </View>
        ) : (
          rows.map((r, i) => (
            <View key={`${r.plan.id}:${r.id}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, borderTopWidth: i ? 1.5 : 0, borderTopColor: c.ink + "22" }}>
              <View style={{ flex: 1 }}>
                <Txt weight="bold" style={isFilled(r.kind, r.value, r.target) ? { color: c.muted, textDecorationLine: "line-through" } : undefined}>{r.label}</Txt>
                <Txt size={12} muted weight="semibold">
                  {r.plan.emoji} {r.plan.title}
                  {r.prayer && times ? ` · ${formatClock(times[r.prayer as PrayerKey], lang)}` : ""}
                  {r.time ? ` · ${fmtT(r.time.startTime)}` : ""}
                </Txt>
              </View>
              <PlanCell kind={r.kind} value={r.value} target={r.target} unit={r.unit} label={r.label} onChange={(value) => setEntry.mutate({ rowId: r.id, slot: r.slot, value })} />
            </View>
          ))
        )}
      </Card>

      <View style={{ flexDirection: "row", gap: 14 }}>
        <Pressable style={{ flex: 1 }} onPress={() => router.navigate("/(tabs)/focus")}>
          {({ pressed }) => (
            <BrutalBox bg={c.success} pressed={pressed} style={{ padding: 14, gap: 6, minHeight: 130 }}>
              <Play size={20} color={c.night} />
              <Txt weight="display" size={26} color={c.night}>{t("today.minutes", { n: mins })}</Txt>
              <Txt weight="bold" size={12} color={c.night}>{t("today.focus")}</Txt>
              <ProgressBar value={mins / goal} color={c.night} />
            </BrutalBox>
          )}
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => router.push("/exams")}>
          {({ pressed }) => (
            <BrutalBox bg={c.primary} pressed={pressed} style={{ padding: 14, gap: 6, minHeight: 130 }}>
              <GraduationCap size={20} color={c.night} />
              {nextExam ? (
                <>
                  <Txt weight="display" size={26} color={c.night}>{examDays} {t("exams.days")}</Txt>
                  <Txt weight="bold" size={12} color={c.night} numberOfLines={1}>{nextExam.label}</Txt>
                </>
              ) : (
                <Txt weight="bold" color={c.night}>{t("exams.empty")}</Txt>
              )}
            </BrutalBox>
          )}
        </Pressable>
      </View>

      {classes.length > 0 && (
        <Card style={{ gap: 4 }}>
          <SectionTitle right={<CalendarClock size={20} color={c.text} />}>{t("more.timetable")}</SectionTitle>
          {classes.map((i) => {
            const live = toMin(i.startTime) <= nowMin && nowMin < toMin(i.endTime);
            const past = toMin(i.endTime) <= nowMin;
            return (
              <Pressable key={i.id} onPress={() => router.push("/schedule")}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    padding: 10,
                    marginTop: 6,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor: live ? c.ink : c.ink + "30",
                    backgroundColor: live ? c.secondary : "transparent",
                    opacity: past ? 0.5 : 1,
                  }}
                >
                  <Txt weight="bold" style={{ flex: 1 }} color={live ? c.night : c.text}>{i.title}</Txt>
                  <Txt weight="semibold" size={12} color={live ? c.night : c.muted}>{fmtT(i.startTime)} – {fmtT(i.endTime)}</Txt>
                </View>
              </Pressable>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
