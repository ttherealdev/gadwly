import { useMemo, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ListChecks, Plus, Trash2 } from "lucide-react-native";
import { BrutalBox, Button, Card, Chips, Field, PageHeader, Screen, Sheet, Tag, Txt } from "~/components/ui";
import { DateTimeField, dateToHhmm, hhmmToDate } from "~/components/date-time-field";
import { useTRPC, type RouterOutputs } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { radius, useColors } from "~/lib/theme";
import { toYmd } from "~/lib/hooks";
import { uuid } from "~/lib/uuid";
import { scheduleKeyOf } from "@shared/planner";

const DAYS = ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"] as const;
const JS_TO_DAY = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const CATS = ["CENTER", "STUDY", "PROJECT", "SPORT", "REST"] as const;
const CAT_COLOR: Record<(typeof CATS)[number], string> = {
  CENTER: "#ff9f1c",
  STUDY: "#2fd48a",
  PROJECT: "#a46bff",
  SPORT: "#4d7cff",
  REST: "#9a9384",
};

type Day = (typeof DAYS)[number];
type Cat = (typeof CATS)[number];
type Item = RouterOutputs["schedule"]["list"][number];
type Draft = { id: string; title: string; day: Day; category: Cat; startTime: string; endTime: string; notes: string };

export default function Schedule() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const [day, setDay] = useState<Day>(JS_TO_DAY[new Date().getDay()]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [linking, setLinking] = useState<Item | null>(null);

  const list = useQuery(trpc.schedule.list.queryOptions());
  const links = useQuery(trpc.planner.scheduleLinks.queryOptions());
  const plans = useQuery({ ...trpc.planner.list.queryOptions({ today: toYmd(new Date()), archived: false }), enabled: !!linking });
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: trpc.schedule.list.queryKey() });
    void qc.invalidateQueries({ queryKey: trpc.planner.pathKey() });
  };
  const upsert = useMutation(trpc.schedule.upsert.mutationOptions({ onSuccess: () => { refresh(); setDraft(null); } }));
  const remove = useMutation(trpc.schedule.delete.mutationOptions({ onSuccess: () => { refresh(); setDraft(null); } }));
  const link = useMutation(trpc.planner.linkSchedule.mutationOptions({ onSuccess: () => { refresh(); setLinking(null); Alert.alert(t("timetable.linked")); } }));

  const items = useMemo(() => (list.data ?? []).filter((i) => i.day === day), [list.data, day]);
  const counts = useMemo(() => {
    const m: Partial<Record<Day, number>> = {};
    for (const i of list.data ?? []) m[i.day as Day] = (m[i.day as Day] ?? 0) + 1;
    return m;
  }, [list.data]);
  const fmt = (hhmm: string) => new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", { hour: "numeric", minute: "2-digit" }).format(hhmmToDate(hhmm));

  const openNew = () => setDraft({ id: uuid(), title: "", day, category: "CENTER", startTime: "16:00", endTime: "18:00", notes: "" });
  const openEdit = (i: Item) =>
    setDraft({ id: i.id, title: i.title, day: i.day as Day, category: i.category as Cat, startTime: i.startTime, endTime: i.endTime, notes: i.notes ?? "" });

  return (
    <>
      <Screen refreshing={list.isRefetching} onRefresh={() => void list.refetch()}>
        <PageHeader title={t("timetable.title")} back right={<Button title="" size="sm" icon={<Plus size={18} color={c.night} />} onPress={openNew} />} />

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {DAYS.map((d) => {
            const active = d === day;
            return (
              <Pressable key={d} onPress={() => setDay(d)} style={{ flexGrow: 1 }}>
                <View
                  style={{
                    alignItems: "center",
                    paddingVertical: 8,
                    borderRadius: radius.md,
                    borderWidth: 2,
                    borderColor: active ? c.ink : c.ink + "40",
                    backgroundColor: active ? c.ink : c.card,
                  }}
                >
                  <Txt weight="bold" size={12} color={active ? c.background : c.text}>{t(`daysShort.${d}`)}</Txt>
                  <Txt weight="bold" size={11} color={active ? c.secondary : c.muted}>{counts[d] ?? 0}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>

        {items.length === 0 ? (
          <Card style={{ alignItems: "center", paddingVertical: 32, gap: 12 }}>
            <Txt weight="bold" muted>{t("timetable.empty")}</Txt>
            <Button title={t("timetable.add")} icon={<Plus size={18} color={c.night} />} onPress={openNew} />
          </Card>
        ) : (
          items.map((i) => {
            const tracked = links.data?.[scheduleKeyOf(i.title)];
            return (
              <Pressable key={i.id} onPress={() => openEdit(i)}>
                {({ pressed }) => (
                  <BrutalBox pressed={pressed} style={{ flexDirection: "row", overflow: "hidden" }}>
                    <View style={{ width: 12, backgroundColor: CAT_COLOR[i.category as Cat], borderEndWidth: 2, borderColor: c.ink }} />
                    <View style={{ flex: 1, padding: 14, gap: 6 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Txt weight="bold" size={17} style={{ flex: 1 }} numberOfLines={1}>{i.title}</Txt>
                        <Tag bg={CAT_COLOR[i.category as Cat]}>{t(`categories.${i.category as Cat}`)}</Tag>
                      </View>
                      <Txt weight="semibold" muted>{fmt(i.startTime)} – {fmt(i.endTime)}</Txt>
                      {tracked ? (
                        <Tag bg={c.success}>✓ {t("timetable.tracked", { plan: tracked.map((p) => p.title).join("، ") })}</Tag>
                      ) : (
                        <Pressable onPress={() => setLinking(i)} hitSlop={6} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <ListChecks size={16} color={c.text} />
                          <Txt weight="bold" size={13} style={{ textDecorationLine: "underline" }}>{t("timetable.track")}</Txt>
                        </Pressable>
                      )}
                    </View>
                  </BrutalBox>
                )}
              </Pressable>
            );
          })
        )}
      </Screen>

      <Sheet open={!!draft} onClose={() => setDraft(null)} title={draft && list.data?.some((i) => i.id === draft.id) ? t("timetable.edit") : t("timetable.add")}>
        {draft && (
          <>
            <Field label={t("timetable.name")} value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} placeholder={t("timetable.namePlaceholder")} maxLength={120} />
            <Chips label={t("timetable.day")} value={draft.day} onChange={(d) => setDraft({ ...draft, day: d })} options={DAYS.map((d) => ({ value: d, label: t(`daysShort.${d}`) }))} />
            <Chips
              label={t("timetable.category")}
              value={draft.category}
              onChange={(cat) => setDraft({ ...draft, category: cat })}
              options={CATS.map((x) => ({ value: x, label: t(`categories.${x}`), color: CAT_COLOR[x] }))}
            />
            <View style={{ flexDirection: "row", gap: 12 }}>
              <DateTimeField mode="time" label={t("timetable.from")} value={hhmmToDate(draft.startTime)} onChange={(d) => setDraft({ ...draft, startTime: dateToHhmm(d) })} />
              <DateTimeField mode="time" label={t("timetable.to")} value={hhmmToDate(draft.endTime)} onChange={(d) => setDraft({ ...draft, endTime: dateToHhmm(d) })} />
            </View>
            <Field label={t("timetable.notes")} value={draft.notes} onChangeText={(notes) => setDraft({ ...draft, notes })} multiline maxLength={2000} />
            <View style={{ flexDirection: "row", gap: 10 }}>
              {list.data?.some((i) => i.id === draft.id) && (
                <Button title="" variant="danger" icon={<Trash2 size={18} color={c.night} />} loading={remove.isPending} onPress={() => remove.mutate({ id: draft.id })} />
              )}
              <Button
                title={t("timetable.save")}
                style={{ flex: 1 }}
                disabled={!draft.title.trim()}
                loading={upsert.isPending}
                onPress={() => upsert.mutate({ ...draft, title: draft.title.trim(), notes: draft.notes || undefined })}
              />
            </View>
          </>
        )}
      </Sheet>

      <Sheet open={!!linking} onClose={() => setLinking(null)} title={t("timetable.pickPlan")}>
        {(plans.data ?? []).map((p) => (
          <Button key={p.id} variant="outline" title={`${p.emoji ?? "📚"}  ${p.title}`} loading={link.isPending} onPress={() => linking && link.mutate({ planId: p.id, titles: [linking.title] })} />
        ))}
      </Sheet>
    </>
  );
}
