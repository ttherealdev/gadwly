import { useEffect, useRef, useState } from "react";
import { AppState, Pressable, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import Svg, { Circle } from "react-native-svg";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react-native";
import { Button, Card, Screen, Segmented, Txt, mono } from "~/components/ui";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { font, useColors } from "~/lib/theme";
import { cancelFocusEnd, scheduleFocusEnd } from "~/lib/notifications";
import { SoundsCard } from "~/components/sounds-card";

type Phase = "focus" | "short" | "long";
const PRESETS: Record<Phase, number>[] = [
  { focus: 25, short: 5, long: 15 },
  { focus: 50, short: 10, long: 20 },
  { focus: 90, short: 15, long: 30 },
];
const KEY = "gadwly.focus";

type State = {
  phase: Phase;
  endAt: number | null;
  remaining: number | null;
  sessionId: string | null;
  cycle: number;
  label: string;
  preset: number;
};
const initial: State = {
  phase: "focus",
  endAt: null,
  remaining: null,
  sessionId: null,
  cycle: 0,
  label: "",
  preset: 0,
};

function uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export default function Focus() {
  const { t } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const [s, setS] = useState<State>(initial);
  const [now, setNow] = useState(Date.now());
  const loaded = useRef(false);
  const stats = useQuery(
    trpc.pomodoro.stats.queryOptions({
      tzOffset: new Date().getTimezoneOffset(),
    })
  );
  const start = useMutation(trpc.pomodoro.start.mutationOptions());
  const finish = useMutation(
    trpc.pomodoro.finish.mutationOptions({
      onSuccess: () =>
        qc.invalidateQueries({ queryKey: trpc.pomodoro.stats.pathKey() }),
    })
  );

  // Persist across app restarts (the end time is wall-clock based).
  useEffect(() => {
    void SecureStore.getItemAsync(KEY).then((raw) => {
      if (raw) setS({ ...initial, ...JSON.parse(raw) });
      loaded.current = true;
    });
  }, []);
  useEffect(() => {
    if (loaded.current) void SecureStore.setItemAsync(KEY, JSON.stringify(s));
  }, [s]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    const sub = AppState.addEventListener("change", () => setNow(Date.now()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  const MIN = PRESETS[s.preset] ?? PRESETS[0];
  const total = MIN[s.phase] * 60;
  const left = s.endAt
    ? Math.max(0, Math.ceil((s.endAt - now) / 1000))
    : s.remaining ?? total;
  const running = s.endAt != null;

  // Phase complete.
  useEffect(() => {
    if (!s.endAt || now < s.endAt) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (s.phase === "focus" && s.sessionId)
      finish.mutate({ id: s.sessionId, completed: true });
    const cycle =
      s.phase === "focus" ? s.cycle + 1 : s.phase === "long" ? 0 : s.cycle;
    const phase: Phase =
      s.phase === "focus" ? (cycle >= 4 ? "long" : "short") : "focus";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setS({ ...s, phase, cycle, endAt: null, remaining: null, sessionId: null });
  }, [now, s, finish]);

  function toggle() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (running) {
      void cancelFocusEnd();
      setS({ ...s, endAt: null, remaining: left });
      return;
    }
    let sessionId = s.sessionId;
    if (s.phase === "focus" && !sessionId) {
      sessionId = uuid();
      start.mutate({
        id: sessionId,
        label: s.label || undefined,
        focusMin: MIN.focus,
        breakMin: MIN.short,
      });
    }
    const endAt = Date.now() + left * 1000;
    void scheduleFocusEnd(
      new Date(endAt),
      s.phase === "focus" ? t("focus.doneFocus") : t("focus.doneBreak"),
      s.label || undefined
    );
    setNow(Date.now());
    setS({ ...s, sessionId, endAt, remaining: null });
  }

  function skip() {
    void cancelFocusEnd();
    if (s.sessionId) finish.mutate({ id: s.sessionId, completed: false });
    const phase: Phase = s.phase === "focus" ? "short" : "focus";
    setS({
      ...s,
      phase,
      cycle: s.phase === "long" ? 0 : s.cycle,
      endAt: null,
      remaining: null,
      sessionId: null,
    });
  }

  function reset(phase: Phase = s.phase) {
    void cancelFocusEnd();
    if (s.sessionId) finish.mutate({ id: s.sessionId, completed: false });
    setS({ ...s, phase, endAt: null, remaining: null, sessionId: null });
  }

  const R = 120;
  const C = 2 * Math.PI * R;
  const color =
    s.phase === "focus"
      ? c.primary
      : s.phase === "short"
      ? c.success
      : c.prayer;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <Screen>
      <Txt weight="display" size={34}>
        {t("focus.title")}
      </Txt>
      <Segmented<Phase>
        value={s.phase}
        onChange={(p) => reset(p)}
        options={[
          { value: "focus", label: t("focus.focus") },
          { value: "short", label: t("focus.short") },
          { value: "long", label: t("focus.long") },
        ]}
      />
      <Card style={{ alignItems: "center", gap: 18, paddingVertical: 28 }}>
        <View
          style={{
            width: 280,
            height: 280,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Svg
            width={280}
            height={280}
            style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
          >
            <Circle
              cx={140}
              cy={140}
              r={R}
              stroke={color}
              strokeOpacity={0.12}
              strokeWidth={14}
              fill="none"
            />
            <Circle
              cx={140}
              cy={140}
              r={R}
              stroke={color}
              strokeWidth={14}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (left / total)}
            />
          </Svg>
          <Txt weight="display" size={72} style={mono}>
            {mm}:{ss}
          </Txt>
          <Txt weight="semibold" color={color}>
            {t(`focus.${s.phase}`)}
          </Txt>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
            {[0, 1, 2, 3].map((i) => (
              <View
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i < s.cycle ? c.primary : c.border,
                }}
              />
            ))}
          </View>
        </View>
        <TextInput
          value={s.label}
          onChangeText={(label) => setS({ ...s, label })}
          placeholder={t("focus.label")}
          placeholderTextColor={c.muted}
          maxLength={80}
          style={{
            alignSelf: "stretch",
            height: 48,
            borderRadius: 8,
            borderWidth: 2.5,
            borderColor: c.ink,
            textAlign: "center",
            color: c.text,
            fontFamily: font.medium,
            fontSize: 16,
          }}
        />
        {!!stats.data?.topLabels.length && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
            {stats.data.topLabels.map((l) => (
              <Pressable
                key={l.label}
                onPress={() => setS({ ...s, label: l.label })}
                style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 2, borderColor: s.label === l.label ? c.ink : c.ink + "40", backgroundColor: s.label === l.label ? c.secondary : "transparent" }}
              >
                <Txt weight="bold" size={12} color={s.label === l.label ? c.night : c.text}>{l.label}</Txt>
              </Pressable>
            ))}
          </View>
        )}
        {s.endAt == null && s.remaining == null && (
          <View style={{ alignSelf: "stretch" }}>
            <Segmented
              value={String(s.preset)}
              onChange={(v) => setS({ ...s, preset: Number(v) })}
              options={PRESETS.map((p, i) => ({ value: String(i), label: `${p.focus}/${p.short}` }))}
            />
          </View>
        )}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Button
            title=""
            variant="outline"
            icon={<RotateCcw size={20} color={c.text} />}
            onPress={() => reset()}
            style={{ width: 54 }}
          />
          <Button
            title={
              running
                ? t("focus.pause")
                : s.remaining != null
                ? t("focus.resume")
                : t("focus.start")
            }
            size="lg"
            icon={
              running ? (
                <Pause size={22} color={c.onPrimary} />
              ) : (
                <Play size={22} color={c.onPrimary} />
              )
            }
            onPress={toggle}
            style={{ minWidth: 170, backgroundColor: color }}
          />
          <Button
            title=""
            variant="outline"
            icon={<SkipForward size={20} color={c.text} />}
            onPress={skip}
            style={{ width: 54 }}
          />
        </View>
      </Card>
      <Txt muted style={{ textAlign: "center" }}>
        {t("focus.todayMin", { n: stats.data?.todayMinutes ?? 0 })}
      </Txt>
      <SoundsCard />
    </Screen>
  );
}
