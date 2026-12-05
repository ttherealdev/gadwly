import { useState } from "react";
import { Modal, Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react-native";
import { Button, Card, ProgressBar, Screen, Tag, Txt } from "~/components/ui";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { toYmd } from "~/lib/hooks";
import { font, useColors } from "~/lib/theme";

const COLORS: Record<string, string> = { blue: "#4d7cff", green: "#2fd48a", violet: "#cbbcff", amber: "#ffe14d", rose: "#ff8fab", cyan: "#5ce1e6" };
type Template = "routine" | "prayers" | "study" | "blank";

function lastSaturday() {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return toYmd(d);
}

export default function Planner() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const list = useQuery(
    trpc.planner.list.queryOptions({
      today: toYmd(new Date()),
      archived: false,
    })
  );
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [weeks, setWeeks] = useState("4");
  const [template, setTemplate] = useState<Template>("routine");
  const create = useMutation(
    trpc.planner.create.mutationOptions({
      onSuccess: (res) => {
        setCreating(false);
        void qc.invalidateQueries({ queryKey: trpc.planner.pathKey() });
        router.push(`/plan/${res.id}`);
      },
    })
  );

  return (
    <>
      <Screen
        refreshing={list.isRefetching}
        onRefresh={() => void list.refetch()}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Txt weight="display" size={34}>
            {t("planner.title")}
          </Txt>
          <Button
            title={t("planner.newPlan")}
            size="sm"
            icon={<Plus size={16} color={c.onPrimary} />}
            onPress={() => {
              setTitle("");
              setCreating(true);
            }}
          />
        </View>

        {list.data?.length === 0 && (
          <Card style={{ alignItems: "center", paddingVertical: 36, gap: 8 }}>
            <Txt weight="bold" size={18}>
              {t("planner.empty")}
            </Txt>
            <Txt muted style={{ textAlign: "center" }}>
              {t("planner.emptyHint")}
            </Txt>
          </Card>
        )}

        {list.data?.map((p) => {
          const color = COLORS[p.color] ?? COLORS.blue;
          const ratio = p.thisWeek.total
            ? p.thisWeek.done / p.thisWeek.total
            : 0;
          return (
            <Pressable key={p.id} onPress={() => router.push(`/plan/${p.id}`)}>
              {({ pressed }) => (
                <Card
                  style={{
                    gap: 12,
                    transform: [{ translateY: pressed ? 2 : 0 }],
                    borderTopWidth: 12,
                    borderTopColor: color,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 16,
                        backgroundColor: color,
                        borderWidth: 2.5,
                        borderColor: c.ink,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Txt size={24}>{p.emoji ?? "📚"}</Txt>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="bold" size={17} numberOfLines={1}>
                        {p.title}
                      </Txt>
                      <Txt size={13} muted>
                        {t("planner.week", {
                          n: Math.min(p.currentWeek + 1, p.weeks),
                        })}{" "}
                        {t("planner.of", { total: p.weeks })}
                      </Txt>
                    </View>
                    <Tag>{Math.round(ratio * 100)}%</Tag>
                  </View>
                  <ProgressBar value={ratio} color={c.success} />
                </Card>
              )}
            </Pressable>
          );
        })}
      </Screen>

      <Modal
        visible={creating}
        transparent
        animationType="slide"
        onRequestClose={() => setCreating(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "flex-end",
          }}
          onPress={() => setCreating(false)}
        >
          <Pressable
            style={{
              backgroundColor: c.card,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              borderWidth: 2.5,
              borderColor: c.ink,
              padding: 22,
              paddingBottom: 40,
              gap: 14,
            }}
          >
            <Txt weight="bold" size={20}>
              {t("planner.newPlan")}
            </Txt>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t("planner.planName")}
              placeholderTextColor={c.muted}
              autoFocus
              style={{
                height: 50,
                borderRadius: 8,
                borderWidth: 2.5,
                borderColor: c.ink,
                paddingHorizontal: 14,
                color: c.text,
                fontFamily: font.medium,
                fontSize: 16,
                textAlign: lang === "ar" ? "right" : "left",
              }}
            />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Txt weight="semibold">{t("planner.weeks")}</Txt>
              <TextInput
                value={weeks}
                onChangeText={(v) => setWeeks(v.replace(/\D/g, "").slice(0, 2))}
                keyboardType="number-pad"
                style={{
                  width: 70,
                  height: 44,
                  borderRadius: 8,
                  borderWidth: 2.5,
                  borderColor: c.ink,
                  color: c.text,
                  fontFamily: font.bold,
                  fontSize: 16,
                  textAlign: "center",
                }}
              />
            </View>
            <View style={{ gap: 8 }}>
              {(["routine", "prayers", "study", "blank"] as const).map((id) => (
                <Pressable
                  key={id}
                  onPress={() => setTemplate(id)}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    borderWidth: 2,
                    borderColor: template === id ? c.ink : c.ink + "40",
                    backgroundColor:
                      template === id ? c.primarySoft : "transparent",
                  }}
                >
                  <Txt weight="semibold">{t(`planner.templates.${id}`)}</Txt>
                </Pressable>
              ))}
            </View>
            <Button
              title={t("planner.create")}
              size="lg"
              loading={create.isPending}
              disabled={!title.trim()}
              onPress={() =>
                create.mutate({
                  title: title.trim(),
                  color: "blue",
                  emoji:
                    template === "prayers"
                      ? "🕌"
                      : template === "study"
                      ? "📚"
                      : "🎯",
                  startDate: lastSaturday(),
                  weeks: Math.min(52, Math.max(1, Number(weeks) || 4)),
                  template,
                  locale: lang,
                })
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
