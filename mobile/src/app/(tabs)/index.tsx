import { View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  Card,
  Screen,
  SectionTitle,
  Txt,
  ProgressBar,
  Button,
} from "~/components/ui";
import { PlanCell } from "~/components/plan-cell";
import { NextPrayerHero } from "~/components/next-prayer";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { authClient } from "~/lib/auth";
import { toYmd, usePrayer, usePrefs } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { formatClock, type PrayerKey } from "@shared/prayer";
import { isFilled } from "@shared/planner";

export default function Today() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const { data: session } = authClient.useSession();
  const { times, settings } = usePrayer();
  const prefs = usePrefs();
  const today = toYmd(new Date());
  const key = trpc.planner.today.queryKey({ today });
  const plan = useQuery(trpc.planner.today.queryOptions({ today }));
  const stats = useQuery(
    trpc.pomodoro.stats.queryOptions({
      tzOffset: new Date().getTimezoneOffset(),
    })
  );
  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, value }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) =>
          old?.map((p) => ({
            ...p,
            rows: p.rows.map((r) => (r.id === rowId ? { ...r, value } : r)),
          }))
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () =>
        qc.invalidateQueries({ queryKey: trpc.planner.pathKey() }),
    })
  );

  const h = new Date().getHours();
  const greet =
    h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  const rows =
    plan.data?.flatMap((p) => p.rows.map((r) => ({ ...r, plan: p }))) ?? [];
  const done = rows.filter((r) => isFilled(r.kind, r.value, r.target)).length;
  const goal = prefs.data?.dailyFocusGoalMin ?? 120;
  const mins = stats.data?.todayMinutes ?? 0;

  return (
    <Screen
      refreshing={plan.isRefetching}
      onRefresh={() => {
        void plan.refetch();
        void stats.refetch();
        void prefs.refetch();
      }}
    >
      <View>
        <Txt weight="display" size={34}>
          {t(`greet.${greet}` as never)}، {session?.user.name?.split(" ")[0]}
        </Txt>
        <Txt muted>
          {new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }).format(new Date())}
        </Txt>
      </View>

      {settings ? (
        <NextPrayerHero />
      ) : (
        <Card style={{ gap: 10 }}>
          <Txt weight="semibold">{t("prayer.needLocation")}</Txt>
          <Button
            title={t("prayer.setLocation")}
            variant="prayer"
            onPress={() => router.navigate("/(tabs)/prayer")}
          />
        </Card>
      )}

      <Card>
        <SectionTitle
          right={
            rows.length ? (
              <Txt weight="bold" size={13} muted>
                {t("today.done", { done, total: rows.length })}
              </Txt>
            ) : null
          }
        >
          {t("today.plan")}
        </SectionTitle>
        {rows.length > 0 && (
          <ProgressBar
            value={done / rows.length}
            color={c.success}
            style={{ marginBottom: 8 }}
          />
        )}
        {plan.isLoading ? (
          <Txt muted>{t("common.loading")}</Txt>
        ) : rows.length === 0 ? (
          <Txt muted>
            {plan.data?.length ? t("today.empty") : t("today.noPlans")}
          </Txt>
        ) : (
          rows.map((r) => (
            <View
              key={`${r.plan.id}:${r.id}`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingVertical: 8,
                borderTopWidth: 1,
                borderTopColor: c.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <Txt
                  weight="semibold"
                  style={
                    isFilled(r.kind, r.value, r.target)
                      ? { color: c.muted, textDecorationLine: "line-through" }
                      : undefined
                  }
                >
                  {r.label}
                </Txt>
                <Txt size={12} muted>
                  {r.plan.emoji} {r.plan.title}
                  {r.prayer && times
                    ? ` · ${formatClock(times[r.prayer as PrayerKey], lang)}`
                    : ""}
                </Txt>
              </View>
              <PlanCell
                kind={r.kind}
                value={r.value}
                target={r.target}
                unit={r.unit}
                label={r.label}
                onChange={(value) =>
                  setEntry.mutate({ rowId: r.id, slot: r.slot, value })
                }
              />
            </View>
          ))
        )}
      </Card>

      <Card style={{ gap: 8 }}>
        <SectionTitle>{t("today.focus")}</SectionTitle>
        <Txt weight="display" size={30}>
          {t("today.minutes", { n: mins })}
        </Txt>
        <ProgressBar value={mins / goal} />
        <Button
          title={t("focus.start")}
          onPress={() => router.navigate("/(tabs)/focus")}
          style={{ marginTop: 6 }}
        />
      </Card>
    </Screen>
  );
}
