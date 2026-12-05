"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CloudRain, Coffee, Flame, Loader2, Maximize2, Minimize2, Pause, Play, RotateCcw, Settings2, SkipForward, Sparkles, TrainFront, Trees, Waves } from "lucide-react";
import { toast } from "sonner";
import { useTRPC } from "@/lib/trpc";
import { cn, formatMinutes } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/ui/segmented";
import { ProgressRing } from "@/components/ui/progress-ring";
import { VolumeSlider } from "@/components/ui/volume-slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/shell/page-header";
import { usePreferences } from "@/hooks/use-preferences";
import { SOUND_NAMES, useAmbientSounds, type SoundName } from "@/hooks/use-ambient-sounds";
import { useFocusTimer, type Phase } from "./use-focus-timer";

const SOUND_ICON: Record<SoundName, typeof CloudRain> = {
  rain: CloudRain,
  fire: Flame,
  river: Waves,
  coffee: Coffee,
  transport: TrainFront,
  nature: Trees,
  city: Building2,
  space: Sparkles,
};
/** Flat accent per sound when it's playing. */
const SOUND_BG: Record<SoundName, string> = {
  rain: "bg-prayer text-white",
  fire: "bg-primary text-night",
  river: "bg-[#5ce1e6] text-night",
  coffee: "bg-[#d4a373] text-night",
  transport: "bg-secondary text-night",
  nature: "bg-success text-night",
  city: "bg-accent text-night",
  space: "bg-night text-secondary",
};
const PHASE_COLOR: Record<Phase, string> = {
  focus: "text-primary",
  short: "text-success",
  long: "text-prayer",
};

function fmt(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

async function notify(title: string, body?: string, silent?: boolean) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(title, { body, silent, tag: "focus", icon: "/icons/icon-192.png" });
    else new Notification(title, { body, silent });
  } catch {
    /* ignore */
  }
}

export function FocusPage() {
  const t = useTranslations("focus");
  const locale = useLocale();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const sounds = useAmbientSounds();
  const { data: prefs } = usePreferences();
  const tzOffset = new Date().getTimezoneOffset();
  const { data: stats } = useQuery(trpc.pomodoro.stats.queryOptions({ tzOffset }));
  const startM = useMutation(trpc.pomodoro.start.mutationOptions());
  const finishM = useMutation(
    trpc.pomodoro.finish.mutationOptions({
      onSuccess: (res) => {
        void qc.invalidateQueries({ queryKey: trpc.pomodoro.stats.pathKey() });
        if (res.credited.length) {
          void qc.invalidateQueries({ queryKey: trpc.planner.pathKey() });
          toast.success(t("credited", { rows: res.credited.join("، ") }));
        }
      },
    }),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [zen, setZen] = useState(false);
  const zenRef = useRef<HTMLDivElement>(null);

  const timer = useFocusTimer({
    onFocusStart: (id, label, s) => startM.mutate({ id, label: label || undefined, focusMin: s.focusMin, breakMin: s.shortMin }),
    onFocusEnd: (id, completed) => finishM.mutate({ id, completed }),
    onPhaseComplete: (finished) => {
      if (timer.settings.chime) sounds.chime();
      if (prefs?.pomodoroNotifyEnabled !== false) {
        void notify(finished === "focus" ? t("notifyFocusDone") : t("notifyBreakDone"), timer.label || undefined, prefs?.notificationSoundOn === false);
      }
    },
  });

  // Tab title shows the countdown while running.
  useEffect(() => {
    if (!timer.running) return;
    const prev = document.title;
    document.title = `${fmt(timer.secondsLeft)} · ${t(`phases.${timer.phase}`)}`;
    return () => {
      document.title = prev;
    };
  }, [timer.running, timer.secondsLeft, timer.phase, t]);

  // Space toggles start/pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || settingsOpen) return;
      const el = e.target as HTMLElement | null;
      if (el?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(el?.tagName ?? "")) return;
      e.preventDefault();
      if (timer.running) timer.pause();
      else {
        sounds.unlock();
        timer.start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [timer, sounds, settingsOpen]);

  useEffect(() => {
    if (!zen) return;
    zenRef.current?.requestFullscreen?.().catch(() => {});
    const onChange = () => !document.fullscreenElement && setZen(false);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [zen]);

  const toggle = () => {
    sounds.unlock();
    if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
    if (timer.running) timer.pause();
    else timer.start();
  };

  const progress = 1 - timer.secondsLeft / timer.total;
  const goal = prefs?.dailyFocusGoalMin ?? 120;
  const todayMin = stats?.todayMinutes ?? 0;
  const R = 130;
  const C = 2 * Math.PI * R;

  const dial = (
    <div className="relative grid place-items-center">
      <svg viewBox="0 0 300 300" className={cn("size-72 -rotate-90 sm:size-80", PHASE_COLOR[timer.phase])}>
        <circle cx="150" cy="150" r={R + 9} fill="none" stroke="var(--ink)" strokeWidth="3" />
        <circle cx="150" cy="150" r={R - 9} fill="none" stroke="var(--ink)" strokeWidth="3" />
        <circle cx="150" cy="150" r={R} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth="15" />
        <circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
          strokeLinecap="butt"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="tabular font-display text-7xl sm:text-8xl" dir="ltr">
            {fmt(timer.secondsLeft)}
          </div>
          <div className="mt-2 inline-block rounded-md border-2 border-ink bg-secondary px-2 text-sm font-black text-night">{t(`phases.${timer.phase}`)}</div>
          <div className="mt-3 flex justify-center gap-1.5" aria-label={t("cycle", { n: timer.cycle, total: timer.settings.longEvery })}>
            {Array.from({ length: timer.settings.longEvery }, (_, i) => (
              <span key={i} className={cn("size-3 rounded-full border-2 border-ink", i < timer.cycle ? "bg-primary" : "bg-card")} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const controls = (
    <div className="flex items-center justify-center gap-3">
      <Button variant="outline" size="icon" className="size-12" onClick={timer.reset} aria-label={t("reset")}>
        <RotateCcw className="size-5" />
      </Button>
      <Button
        variant={timer.phase === "focus" ? "default" : timer.phase === "short" ? "success" : "prayer"}
        onClick={toggle}
        className="h-14 min-w-44 text-lg shadow-brutal"
      >
        {timer.running ? <Pause className="size-6" /> : <Play className="size-6" />}
        {timer.running ? t("pause") : timer.paused ? t("resume") : t("start")}
      </Button>
      <Button variant="outline" size="icon" className="size-12" onClick={timer.skip} aria-label={t("skip")}>
        <SkipForward className="size-5 rtl:rotate-180" />
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <>
            <Button variant="outline" size="icon" onClick={() => setSettingsOpen(true)} aria-label={t("settings")}>
              <Settings2 />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setZen(true)} aria-label={t("zen")}>
              <Maximize2 />
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center gap-7 p-6 sm:p-10">
            <Segmented
              value={timer.phase}
              onChange={timer.setPhase}
              options={[
                { value: "focus", label: t("phases.focus") },
                { value: "short", label: t("phases.short") },
                { value: "long", label: t("phases.long") },
              ]}
            />
            {timer.ready ? dial : <div className="size-72 animate-pulse rounded-full bg-muted sm:size-80" />}
            <div className="w-full max-w-sm">
              <Input
                value={timer.label}
                onChange={(e) => timer.setLabel(e.target.value)}
                placeholder={t("labelPlaceholder")}
                maxLength={80}
                className="h-12 text-center text-base"
                aria-label={t("label")}
              />
              {!!stats?.topLabels.length && (
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {stats.topLabels.map((l) => (
                    <button
                      key={l.label}
                      type="button"
                      onClick={() => timer.setLabel(l.label)}
                      className={cn(
                        "rounded-md border-2 px-3 py-1 text-xs font-black transition-colors",
                        timer.label === l.label ? "border-ink bg-secondary shadow-brutal-sm" : "border-ink/30 bg-card hover:border-ink",
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {controls}
            <p className="hidden text-xs text-muted-foreground sm:block">{t("spaceHint")}</p>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t("today")}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-5">
              <ProgressRing value={todayMin / goal} size={96} stroke={11} className="text-primary">
                <div className="text-center leading-tight">
                  <div className="tabular text-xl font-extrabold">{Math.round((todayMin / goal) * 100)}%</div>
                  <div className="text-[10px] text-muted-foreground">{t("ofGoal")}</div>
                </div>
              </ProgressRing>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">{t("focused")}</dt>
                  <dd className="font-bold">{formatMinutes(todayMin, locale)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("sessions")}</dt>
                  <dd className="font-bold">{stats?.todayCount ?? 0}</dd>
                </div>
                <div className="text-xs text-muted-foreground">{t("goal", { goal: formatMinutes(goal, locale) })}</div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("sounds")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 items-start gap-2.5">
                {SOUND_NAMES.map((name) => {
                  const Icon = SOUND_ICON[name];
                  const on = sounds.enabled[name];
                  return (
                    <div
                      key={name}
                      className={cn(
                        "rounded-lg border-2 transition-[transform,box-shadow,background-color]",
                        on ? cn("border-ink shadow-brutal-sm", SOUND_BG[name]) : "border-ink/30 bg-card hover:-translate-y-0.5 hover:border-ink",
                      )}
                    >
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          sounds.unlock();
                          sounds.toggle(name);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-black"
                      >
                        {sounds.loading[name] ? <Loader2 className="size-4 animate-spin" /> : <Icon className={cn("size-4", on && "animate-pulse")} />}
                        {t(`soundNames.${name}`)}
                      </button>
                      {on && (
                        <div className="px-3 pb-2">
                          <VolumeSlider
                            value={sounds.volume[name]}
                            onValueChange={(v) => sounds.setVolume(name, v)}
                            className="text-current"
                            aria-label={t(`soundNames.${name}`)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs font-semibold text-muted-foreground">{t("soundsHint")}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {zen && (
        <div ref={zenRef} className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 bg-background">
          <Button variant="ghost" size="icon" className="absolute end-4 top-4" onClick={() => setZen(false)} aria-label={t("exitZen")}>
            <Minimize2 />
          </Button>
          {timer.label && <div className="text-xl font-bold text-muted-foreground">{timer.label}</div>}
          {dial}
          {controls}
        </div>
      )}

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("settings")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ["focusMin", 1, 240],
                  ["shortMin", 1, 60],
                  ["longMin", 1, 60],
                ] as const
              ).map(([k, min, max]) => (
                <div key={k} className="space-y-2">
                  <Label htmlFor={k}>{t(`fields.${k}`)}</Label>
                  <Input
                    id={k}
                    type="number"
                    min={min}
                    max={max}
                    value={timer.settings[k]}
                    onChange={(e) => timer.setSettings({ [k]: Math.min(max, Math.max(min, Number(e.target.value) || min)) })}
                    className="text-center"
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                [25, 5, 15],
                [50, 10, 20],
                [90, 15, 30],
              ].map(([f, s, l]) => (
                <Button key={f} variant="secondary" size="sm" onClick={() => timer.setSettings({ focusMin: f, shortMin: s, longMin: l })}>
                  {f}/{s}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="longEvery">{t("fields.longEvery")}</Label>
              <Input
                id="longEvery"
                type="number"
                min={2}
                max={8}
                value={timer.settings.longEvery}
                onChange={(e) => timer.setSettings({ longEvery: Math.min(8, Math.max(2, Number(e.target.value) || 4)) })}
                className="w-24 text-center"
              />
            </div>
            {(["autoStartBreaks", "autoStartFocus", "chime"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">{t(`fields.${k}`)}</span>
                <Switch checked={timer.settings[k]} onCheckedChange={(v) => timer.setSettings({ [k]: v })} />
              </label>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
