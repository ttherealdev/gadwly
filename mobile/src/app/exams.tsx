import { useState } from "react";
import { Pressable, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, Plus, Trash2 } from "lucide-react-native";
import { BrutalBox, Button, Card, Field, PageHeader, Screen, Sheet, Txt, mono } from "~/components/ui";
import { DateTimeField } from "~/components/date-time-field";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { useNow } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { uuid } from "~/lib/uuid";

type Draft = { id: string; label: string; date: Date; isNew: boolean };

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60) };
}

export default function Exams() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const now = useNow(30_000);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const list = useQuery(trpc.exams.list.queryOptions());
  const done = () => {
    void qc.invalidateQueries({ queryKey: trpc.exams.list.queryKey() });
    setDraft(null);
  };
  const upsert = useMutation(
    trpc.exams.upsert.mutationOptions({ onSuccess: done, onError: (e) => setError(e.message === "DUPLICATE_EXAM" ? t("exams.duplicate") : t("common.error")) }),
  );
  const remove = useMutation(trpc.exams.delete.mutationOptions({ onSuccess: done }));
  const exams = list.data ?? [];
  const upcoming = exams.filter((e) => e.targetDate.getTime() > now.getTime());
  const past = exams.filter((e) => e.targetDate.getTime() <= now.getTime());
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

  const openNew = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setHours(9, 0, 0, 0);
    setError(null);
    setDraft({ id: uuid(), label: "", date: d, isNew: true });
  };

  return (
    <>
      <Screen refreshing={list.isRefetching} onRefresh={() => void list.refetch()}>
        <PageHeader title={t("exams.title")} back right={<Button title="" size="sm" icon={<Plus size={18} color={c.night} />} onPress={openNew} />} />

        {upcoming.length === 0 && (
          <Card style={{ alignItems: "center", paddingVertical: 32, gap: 12 }}>
            <GraduationCap size={40} color={c.text} />
            <Txt weight="bold" muted>{t("exams.empty")}</Txt>
            <Button title={t("exams.add")} icon={<Plus size={18} color={c.night} />} onPress={openNew} />
          </Card>
        )}

        {upcoming.map((e, i) => {
          const p = parts(e.targetDate.getTime() - now.getTime());
          const hero = i === 0;
          return (
            <Pressable key={e.id} onPress={() => { setError(null); setDraft({ id: e.id, label: e.label, date: e.targetDate, isNew: false }); }}>
              {({ pressed }) => (
                <BrutalBox bg={hero ? c.primary : c.card} shadow={hero ? 6 : 4} pressed={pressed} style={{ padding: 16, gap: 12 }}>
                  <View>
                    <Txt weight="display" size={hero ? 32 : 26} color={hero ? c.night : c.text}>{e.label}</Txt>
                    <Txt weight="semibold" size={13} color={hero ? c.night : c.muted}>{fmt.format(e.targetDate)}</Txt>
                  </View>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {(["days", "hours", "minutes"] as const).map((k) => (
                      <BrutalBox key={k} shadow={2} bg={hero ? "#fff" : c.secondary} r={8} style={{ flex: 1, alignItems: "center", paddingVertical: 8 }}>
                        <Txt weight="display" size={28} color={c.night} style={mono}>{p[k]}</Txt>
                        <Txt weight="bold" size={11} color={c.night}>{t(`exams.${k}`)}</Txt>
                      </BrutalBox>
                    ))}
                  </View>
                </BrutalBox>
              )}
            </Pressable>
          );
        })}

        {past.length > 0 && (
          <Card style={{ gap: 4 }}>
            <Txt weight="bold" muted size={13}>{t("exams.past")}</Txt>
            {past.map((e) => (
              <View key={e.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6 }}>
                <Txt weight="bold" style={{ textDecorationLine: "line-through", opacity: 0.6 }}>{e.label}</Txt>
                <Pressable onPress={() => remove.mutate({ id: e.id })} hitSlop={8}>
                  <Trash2 size={18} color={c.danger} />
                </Pressable>
              </View>
            ))}
          </Card>
        )}
      </Screen>

      <Sheet open={!!draft} onClose={() => setDraft(null)} title={draft?.isNew ? t("exams.add") : t("exams.edit")}>
        {draft && (
          <>
            <Field label={t("exams.name")} value={draft.label} onChangeText={(label) => setDraft({ ...draft, label })} maxLength={60} />
            <View style={{ flexDirection: "row", gap: 12 }}>
              <DateTimeField
                mode="date"
                label={t("exams.date")}
                value={draft.date}
                onChange={(d) => {
                  const n = new Date(draft.date);
                  n.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                  setDraft({ ...draft, date: n });
                }}
              />
            </View>
            <DateTimeField
              mode="time"
              label={t("exams.time")}
              value={draft.date}
              onChange={(d) => {
                const n = new Date(draft.date);
                n.setHours(d.getHours(), d.getMinutes(), 0, 0);
                setDraft({ ...draft, date: n });
              }}
            />
            {error && <Txt weight="bold" color={c.danger}>{error}</Txt>}
            <View style={{ flexDirection: "row", gap: 10 }}>
              {!draft.isNew && (
                <Button title="" variant="danger" icon={<Trash2 size={18} color={c.night} />} loading={remove.isPending} onPress={() => remove.mutate({ id: draft.id })} />
              )}
              <Button
                title={t("timetable.save")}
                style={{ flex: 1 }}
                disabled={!draft.label.trim()}
                loading={upsert.isPending}
                onPress={() => upsert.mutate({ id: draft.id, label: draft.label.trim(), targetDate: draft.date })}
              />
            </View>
          </>
        )}
      </Sheet>
    </>
  );
}
