import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Button, Card, Loading, ProgressBar, Txt } from "~/components/ui";
import { PlanCell } from "~/components/plan-cell";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { toYmd, usePrayerSettings } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import {
  ROW_GROUPS,
  dateOfSlot,
  dayIndex,
  isActiveWeekday,
  isFilled,
  weekProgress,
} from "@shared/planner";
import { formatClock, getDayTimes, type PrayerKey } from "@shared/prayer";

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const prayer = usePrayerSettings();
  const key = trpc.planner.get.queryKey({ id });
  const { data: plan, isLoading } = useQuery(
    trpc.planner.get.queryOptions({ id })
  );
  const today = plan ? dayIndex(plan.startDate, toYmd(new Date())) : 0;
  const curWeek = plan
    ? Math.min(Math.max(Math.floor(today / 7), 0), plan.weeks - 1)
    : 0;
  const [week, setWeek] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const w = week ?? curWeek;
  const d = day ?? (today >= w * 7 && today < w * 7 + 7 ? today - w * 7 : 0);
  const slot = w * 7 + d;

  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, slot: s, value }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) =>
          old
            ? {
                ...old,
                rows: old.rows.map((r) =>
                  r.id !== rowId
                    ? r
                    : {
                        ...r,
                        entries: [
                          ...r.entries.filter((e) => e.slot !== s),
                          ...(value ? [{ slot: s, value }] : []),
                        ],
                      }
                ),
              }
            : old
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        void qc.invalidateQueries({ queryKey: trpc.planner.today.pathKey() });
      },
    })
  );
  const addPrayers = useMutation(
    trpc.planner.addPrayerRows.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    })
  );

  const date = plan ? dateOfSlot(plan.startDate, slot) : new Date();
  const times = useMemo(
    () =>
      prayer
        ? getDayTimes(
            prayer,
            new Date(
              date.getUTCFullYear(),
              date.getUTCMonth(),
              date.getUTCDate(),
              12
            )
          )
        : null,
    [prayer, date.getTime()] // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (isLoading || !plan) return <Loading />;

  const L = lang === "ar" ? "ar" : "en-US";
  const fmtDay = new Intl.DateTimeFormat(L, {
    weekday: "short",
    timeZone: "UTC",
  });
  const fmtNum = new Intl.DateTimeFormat(L, {
    day: "numeric",
    timeZone: "UTC",
  });
  const flat = plan.rows.flatMap((r) =>
    r.entries.map((e) => ({ ...e, rowId: r.id }))
  );
  const wp = weekProgress(plan.rows as never, flat, w, today);
  const Back = lang === "ar" ? ChevronRight : ChevronLeft;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          backgroundColor: c.card,
          borderBottomWidth: 1,
          borderBottomColor: c.border,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            style={{ padding: 4 }}
          >
            <Back size={26} color={c.text} />
          </Pressable>
          <Txt size={22}>{plan.emoji ?? "📚"}</Txt>
          <Txt weight="bold" size={20} numberOfLines={1} style={{ flex: 1 }}>
            {plan.title}
          </Txt>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {Array.from({ length: plan.weeks }, (_, i) => {
            const p = weekProgress(plan.rows as never, flat, i, today);
            const active = i === w;
            return (
              <Pressable
                key={i}
                onPress={() => {
                  setWeek(i);
                  setDay(null);
                }}
                style={{
                  width: 92,
                  padding: 10,
                  borderRadius: 14,
                  backgroundColor: active ? c.primary : c.background,
                  gap: 6,
                }}
              >
                <Txt
                  weight="bold"
                  size={13}
                  color={active ? c.onPrimary : c.text}
                >
                  {t("planner.week", { n: i + 1 })}
                </Txt>
                <ProgressBar
                  value={p.total ? p.done / p.total : 0}
                  color={active ? "#fff" : c.success}
                />
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const s = w * 7 + i;
            const dt = dateOfSlot(plan.startDate, s);
            const active = i === d;
            return (
              <Pressable
                key={i}
                onPress={() => setDay(i)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 8,
                  borderRadius: 14,
                  backgroundColor: active ? c.primary : "transparent",
                  borderWidth: s === today && !active ? 2 : 0,
                  borderColor: c.primary,
                }}
              >
                <Txt size={11} color={active ? c.onPrimary : c.muted}>
                  {fmtDay.format(dt)}
                </Txt>
                <Txt
                  weight="bold"
                  size={16}
                  color={active ? c.onPrimary : c.text}
                >
                  {fmtNum.format(dt)}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 40,
          gap: 14,
        }}
      >
        <Txt muted size={13}>
          {t("today.done", { done: wp.done, total: wp.total })}
        </Txt>
        {plan.rows.length === 0 && (
          <Button
            title={t("planner.addPrayers")}
            variant="prayer"
            loading={addPrayers.isPending}
            onPress={() => addPrayers.mutate({ planId: id, locale: lang })}
          />
        )}
        {ROW_GROUPS.map((g) => {
          const rows = plan.rows.filter((r) => r.group === g);
          if (!rows.length) return null;
          return (
            <Card key={g} style={{ padding: 0 }}>
              <Txt
                weight="bold"
                size={14}
                style={{
                  paddingHorizontal: 16,
                  paddingTop: 14,
                  paddingBottom: 6,
                }}
              >
                {t(`planner.groups.${g}`)}
              </Txt>
              {rows.map((r) => {
                const s = r.cadence === "WEEKLY" ? w : slot;
                const off =
                  r.cadence === "DAILY" && !isActiveWeekday(r.weekdays, d);
                const value =
                  r.entries.find((e) => e.slot === s)?.value ?? null;
                return (
                  <View
                    key={r.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderTopWidth: 1,
                      borderTopColor: c.border,
                      opacity: off ? 0.4 : 1,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Txt
                        weight="semibold"
                        style={
                          isFilled(r.kind, value, r.target)
                            ? { color: c.muted }
                            : undefined
                        }
                      >
                        {r.label}
                      </Txt>
                      {(r.prayer && times) || r.cadence === "WEEKLY" ? (
                        <Txt size={12} color={r.prayer ? c.prayer : c.muted}>
                          {r.prayer && times
                            ? formatClock(times[r.prayer as PrayerKey], lang)
                            : t("planner.weekly")}
                        </Txt>
                      ) : null}
                    </View>
                    <PlanCell
                      kind={r.kind}
                      value={value}
                      target={r.target}
                      unit={r.unit}
                      label={r.label}
                      disabled={off}
                      onChange={(v) =>
                        setEntry.mutate({ rowId: r.id, slot: s, value: v })
                      }
                    />
                  </View>
                );
              })}
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}
