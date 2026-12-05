import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDown, ArrowUp, MoonStar, Plus, Trash2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { BrutalBox, Button, Card, Chips, Field, Loading, PageHeader, ProgressBar, Segmented, Sheet, Tag, Txt } from "~/components/ui";
import { PlanCell } from "~/components/plan-cell";
import { useTRPC, type RouterOutputs } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { toYmd, usePrayerSettings } from "~/lib/hooks";
import { radius, useColors } from "~/lib/theme";
import { ROW_GROUPS, dateOfSlot, dayIndex, isActiveWeekday, isFilled, weekProgress, type RowCadence, type RowGroup, type RowKind } from "@shared/planner";
import { formatClock, getDayTimes, type PrayerKey } from "@shared/prayer";

type Row = RouterOutputs["planner"]["get"]["rows"][number];
type Draft = {
  id: string | null;
  label: string;
  kind: RowKind;
  group: RowGroup;
  cadence: RowCadence;
  target: string;
  unit: string;
  scheduleKey: string | null;
  focusLabel: string | null;
};

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const prayer = usePrayerSettings();
  const key = trpc.planner.get.queryKey({ id });
  const { data: plan, isLoading } = useQuery(trpc.planner.get.queryOptions({ id }));
  const classes = useQuery(trpc.planner.scheduleOptions.queryOptions());
  const today = plan ? dayIndex(plan.startDate, toYmd(new Date())) : 0;
  const curWeek = plan ? Math.min(Math.max(Math.floor(today / 7), 0), plan.weeks - 1) : 0;
  const [week, setWeek] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [view, setView] = useState<"day" | "weeks">("day");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [menuRow, setMenuRow] = useState<Row | null>(null);
  const w = week ?? curWeek;
  const d = day ?? (today >= w * 7 && today < w * 7 + 7 ? today - w * 7 : 0);
  const slot = w * 7 + d;

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: key });
    void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
    void qc.invalidateQueries({ queryKey: trpc.planner.today.pathKey() });
  };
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
                  r.id !== rowId ? r : { ...r, entries: [...r.entries.filter((e) => e.slot !== s), ...(value ? [{ slot: s, value }] : [])] },
                ),
              }
            : old,
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        void qc.invalidateQueries({ queryKey: trpc.planner.today.pathKey() });
      },
    }),
  );
  const addPrayers = useMutation(trpc.planner.addPrayerRows.mutationOptions({ onSuccess: invalidate }));
  const addRow = useMutation(trpc.planner.addRow.mutationOptions({ onSuccess: () => { invalidate(); setDraft(null); } }));
  const updateRow = useMutation(trpc.planner.updateRow.mutationOptions({ onSuccess: () => { invalidate(); setDraft(null); } }));
  const deleteRow = useMutation(trpc.planner.deleteRow.mutationOptions({ onSuccess: () => { invalidate(); setMenuRow(null); } }));
  const reorder = useMutation(trpc.planner.reorderRows.mutationOptions({ onSuccess: invalidate }));

  const date = plan ? dateOfSlot(plan.startDate, slot) : new Date();
  const dateMs = date.getTime();
  const times = useMemo(() => {
    if (!prayer) return null;
    const x = new Date(dateMs);
    return getDayTimes(prayer, new Date(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 12));
  }, [prayer, dateMs]);

  if (isLoading || !plan) return <Loading />;

  const L = lang === "ar" ? "ar" : "en-US";
  const fmtDay = new Intl.DateTimeFormat(L, { weekday: "short", timeZone: "UTC" });
  const fmtNum = new Intl.DateTimeFormat(L, { day: "numeric", timeZone: "UTC" });
  const flat = plan.rows.flatMap((r) => r.entries.map((e) => ({ ...e, rowId: r.id })));
  const wp = weekProgress(plan.rows as never, flat, w, today);

  const openNew = () => setDraft({ id: null, label: "", kind: "CHECK", group: "TASK", cadence: "DAILY", target: "", unit: "", scheduleKey: null, focusLabel: null });
  const openEdit = (r: Row) =>
    setDraft({
      id: r.id,
      label: r.label,
      kind: r.kind,
      group: r.group,
      cadence: r.cadence,
      target: r.target ? String(r.target) : "",
      unit: r.unit ?? "",
      scheduleKey: r.scheduleKey ?? null,
      focusLabel: r.focusLabel ?? null,
    });
  const save = () => {
    if (!draft) return;
    const body = {
      label: draft.label.trim(),
      kind: draft.kind,
      group: draft.group,
      cadence: draft.cadence,
      target: draft.kind === "NUMBER" && Number(draft.target) > 0 ? Number(draft.target) : null,
      unit: draft.kind === "NUMBER" ? draft.unit.trim() || null : null,
      scheduleKey: draft.scheduleKey,
      focusLabel: draft.kind === "NUMBER" ? draft.focusLabel : null,
    };
    if (draft.id) updateRow.mutate({ id: draft.id, ...body });
    else addRow.mutate({ planId: id, weekdays: 127, ...body });
  };
  const move = (r: Row, dir: -1 | 1) => {
    const ids = plan.rows.map((x) => x.id);
    const i = ids.indexOf(r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorder.mutate({ planId: id, ids });
    setMenuRow(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, gap: 12, backgroundColor: c.card, borderBottomWidth: 2.5, borderBottomColor: c.ink }}>
        <PageHeader
          title={`${plan.emoji ?? "📚"} ${plan.title}`}
          back
          right={<Button title="" size="sm" icon={<Plus size={18} color={c.night} />} onPress={openNew} />}
        />
        <Segmented<"day" | "weeks">
          value={view}
          onChange={setView}
          options={[
            { value: "day", label: t("row.views.day") },
            { value: "weeks", label: t("row.views.weeks") },
          ]}
        />
        {view === "day" && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
              {Array.from({ length: plan.weeks }, (_, i) => {
                const p = weekProgress(plan.rows as never, flat, i, today);
                const active = i === w;
                return (
                  <Pressable key={i} onPress={() => { setWeek(i); setDay(null); }}>
                    <View style={{ width: 96, padding: 8, borderRadius: radius.md, borderWidth: 2, borderColor: active ? c.ink : c.ink + "40", backgroundColor: active ? c.ink : c.card, gap: 6 }}>
                      <Txt weight="bold" size={13} color={active ? c.background : c.text}>{t("planner.week", { n: i + 1 })}</Txt>
                      <ProgressBar value={p.total ? p.done / p.total : 0} color={active ? c.secondary : c.success} style={{ height: 10 }} />
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 5 }}>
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
                      paddingVertical: 7,
                      borderRadius: radius.md,
                      borderWidth: 2,
                      borderColor: active || s === today ? c.ink : c.ink + "30",
                      backgroundColor: active ? c.secondary : c.card,
                    }}
                  >
                    <Txt size={11} weight="bold" color={active ? c.night : c.muted}>{fmtDay.format(dt)}</Txt>
                    <Txt weight="bold" size={16} color={active ? c.night : c.text}>{fmtNum.format(dt)}</Txt>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40, gap: 16 }}>
        {view === "day" && <Tag>{t("today.done", { done: wp.done, total: wp.total })}</Tag>}
        {!plan.rows.some((r) => r.prayer) && (
          <Button title={t("planner.addPrayers")} variant="prayer" icon={<MoonStar size={18} color="#fff" />} loading={addPrayers.isPending} onPress={() => addPrayers.mutate({ planId: id, locale: lang })} />
        )}

        {view === "weeks" ? (
          <Card style={{ padding: 0 }}>
            <ScrollView horizontal>
              <View style={{ padding: 12, gap: 6 }}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <View style={{ width: 120 }} />
                  {Array.from({ length: plan.weeks }, (_, i) => (
                    <Txt key={i} weight="bold" size={11} style={{ width: 54, textAlign: "center" }} color={i === curWeek ? c.primary : c.muted}>
                      {t("planner.week", { n: i + 1 })}
                    </Txt>
                  ))}
                </View>
                {plan.rows.map((r) => (
                  <View key={r.id} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                    <Txt weight="bold" size={13} numberOfLines={1} style={{ width: 120 }}>{r.label}</Txt>
                    {Array.from({ length: plan.weeks }, (_, wk) => {
                      const p = weekProgress([r] as never, r.entries.map((e) => ({ ...e, rowId: r.id })), wk, today);
                      const ratio = p.total ? p.done / p.total : 0;
                      const future = wk * 7 > today;
                      return (
                        <View
                          key={wk}
                          style={{
                            width: 54,
                            height: 34,
                            borderRadius: 6,
                            borderWidth: 2,
                            borderColor: future ? c.ink + "30" : c.ink,
                            borderStyle: future ? "dashed" : "solid",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: future ? "transparent" : ratio >= 1 ? c.success : ratio >= 0.6 ? c.successSoft : ratio > 0 ? c.secondary : c.mutedBg,
                          }}
                        >
                          <Txt weight="bold" size={12} color={future ? c.muted : c.night}>{p.done}/{p.total}</Txt>
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            </ScrollView>
          </Card>
        ) : (
          ROW_GROUPS.map((g) => {
            const rows = plan.rows.filter((r) => r.group === g);
            if (!rows.length) return null;
            return (
              <BrutalBox key={g} style={{ overflow: "hidden" }}>
                <View style={{ paddingHorizontal: 14, paddingVertical: 8, backgroundColor: c.mutedBg, borderBottomWidth: 2, borderBottomColor: c.ink }}>
                  <Txt weight="display" size={18}>{t(`planner.groups.${g}`)}</Txt>
                </View>
                {rows.map((r, idx) => {
                  const s = r.cadence === "WEEKLY" ? w : slot;
                  const off = r.cadence === "DAILY" && !isActiveWeekday(r.weekdays, d);
                  const value = r.entries.find((e) => e.slot === s)?.value ?? null;
                  const sub = r.prayer && times ? formatClock(times[r.prayer as PrayerKey], lang) : r.schedule?.length ? `${r.schedule[0].startTime}–${r.schedule[0].endTime}` : r.cadence === "WEEKLY" ? t("planner.weekly") : null;
                  return (
                    <Pressable
                      key={r.id}
                      onLongPress={() => {
                        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setMenuRow(r);
                      }}
                      delayLongPress={350}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        paddingHorizontal: 14,
                        paddingVertical: 10,
                        borderTopWidth: idx ? 1.5 : 0,
                        borderTopColor: c.ink + "22",
                        opacity: off ? 0.4 : 1,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Txt weight="bold" style={isFilled(r.kind, value, r.target) ? { color: c.muted, textDecorationLine: "line-through" } : undefined}>{r.label}</Txt>
                        {sub ? <Txt size={12} weight="semibold" color={r.prayer ? c.prayer : c.muted}>{sub}</Txt> : null}
                      </View>
                      <PlanCell kind={r.kind} value={value} target={r.target} unit={r.unit} label={r.label} disabled={off} onChange={(v) => setEntry.mutate({ rowId: r.id, slot: s, value: v })} />
                    </Pressable>
                  );
                })}
              </BrutalBox>
            );
          })
        )}
        {view === "day" && plan.rows.length > 0 && <Txt muted size={12} style={{ textAlign: "center" }}>{t("row.hint")}</Txt>}
      </ScrollView>

      <Sheet open={!!menuRow} onClose={() => setMenuRow(null)} title={menuRow?.label ?? ""}>
        {menuRow && (
          <>
            <Button title={t("row.edit")} variant="secondary" onPress={() => { openEdit(menuRow); setMenuRow(null); }} />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button title={t("row.moveUp")} variant="outline" style={{ flex: 1 }} icon={<ArrowUp size={16} color={c.text} />} onPress={() => move(menuRow, -1)} />
              <Button title={t("row.moveDown")} variant="outline" style={{ flex: 1 }} icon={<ArrowDown size={16} color={c.text} />} onPress={() => move(menuRow, 1)} />
            </View>
            <Button
              title={t("row.delete")}
              variant="danger"
              icon={<Trash2 size={16} color={c.night} />}
              loading={deleteRow.isPending}
              onPress={() =>
                Alert.alert(t("row.delete"), menuRow.label, [
                  { text: t("planner.cancel"), style: "cancel" },
                  { text: t("row.delete"), style: "destructive", onPress: () => deleteRow.mutate({ id: menuRow.id }) },
                ])
              }
            />
          </>
        )}
      </Sheet>

      <Sheet open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? t("row.edit") : t("row.add")}>
        {draft && (
          <>
            <Field label={t("row.label")} value={draft.label} onChangeText={(label) => setDraft({ ...draft, label })} maxLength={80} />
            <Chips
              label={t("row.kind")}
              value={draft.kind}
              onChange={(kind) => setDraft({ ...draft, kind })}
              options={(["CHECK", "TEXT", "NUMBER"] as const).map((k) => ({ value: k, label: t(`row.kinds.${k}`) }))}
            />
            {draft.kind === "NUMBER" && (
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Field label={t("row.target")} value={draft.target} onChangeText={(target) => setDraft({ ...draft, target: target.replace(/[^\d.]/g, "") })} keyboardType="decimal-pad" />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label={t("row.unit")} value={draft.unit} onChangeText={(unit) => setDraft({ ...draft, unit })} maxLength={20} />
                </View>
              </View>
            )}
            <Chips label={t("row.group")} value={draft.group} onChange={(group) => setDraft({ ...draft, group })} options={ROW_GROUPS.map((g) => ({ value: g, label: t(`planner.groups.${g}`) }))} />
            <Chips
              label={t("row.cadence")}
              value={draft.cadence}
              onChange={(cadence) => setDraft({ ...draft, cadence })}
              options={[
                { value: "DAILY" as const, label: t("row.daily") },
                { value: "WEEKLY" as const, label: t("row.weekly") },
              ]}
            />
            {!!classes.data?.length && draft.cadence === "DAILY" && (
              <Chips
                label={t("row.link")}
                value={draft.scheduleKey ?? "__none"}
                onChange={(k) => setDraft({ ...draft, scheduleKey: k === "__none" ? null : k, label: draft.label || classes.data?.find((x) => x.key === k)?.title || "" })}
                options={[{ value: "__none", label: t("row.none") }, ...classes.data.map((x) => ({ value: x.key, label: x.title }))]}
              />
            )}
            {draft.kind === "NUMBER" && (
              <Chips
                label={t("row.focus")}
                value={draft.focusLabel === null ? "off" : "all"}
                onChange={(v) => setDraft({ ...draft, focusLabel: v === "all" ? "*" : null })}
                options={[
                  { value: "off", label: t("row.none") },
                  { value: "all", label: t("row.focusAll") },
                ]}
              />
            )}
            <Button title={t("planner.save")} disabled={!draft.label.trim()} loading={addRow.isPending || updateRow.isPending} onPress={save} />
          </>
        )}
      </Sheet>
    </View>
  );
}
