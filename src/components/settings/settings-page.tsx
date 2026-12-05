"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, BellRing, Globe, MapPin, Monitor, Moon, Palette, Send, Sun, Target, TriangleAlert, User, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { cn, formatMinutes } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/shell/page-header";
import { UserAvatar } from "@/components/user-avatar";
import { LocationDialog } from "@/components/prayer/location-dialog";
import { useTheme, type Theme } from "@/components/theme/theme";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { usePushSubscription } from "@/hooks/use-push-subscription";
import { useMounted } from "@/hooks/use-now";
import { playAdhan, stopAdhan, useAdhanPlaying } from "@/lib/audio";
import { CALC_METHODS, MADHABS, PRAYERS, type CalcMethod, type MadhabName } from "@/shared/prayer";

const FIELD = { Fajr: "notifyFajr", Dhuhr: "notifyDhuhr", Asr: "notifyAsr", Maghrib: "notifyMaghrib", Isha: "notifyIsha" } as const;

function Row({ label, hint, children }: { label: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-black">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SectionTitle({ icon: Icon, children }: { icon: typeof Bell; children: React.ReactNode }) {
  return (
    <CardTitle>
      <span className="grid size-8 place-items-center rounded-md border-2 border-ink bg-secondary shadow-brutal-sm">
        <Icon className="size-4" />
      </span>
      {children}
    </CardTitle>
  );
}

export function SettingsPage() {
  const t = useTranslations("settings");
  const tp = useTranslations("prayers");
  const tPrayer = useTranslations("prayer");
  const locale = useLocale();
  const router = useRouter();
  const mounted = useMounted();
  const { data: session } = useSession();
  const { data: prefs } = usePreferences();
  const update = useUpdatePreferences();
  const push = usePushSubscription();
  const { theme, setTheme } = useTheme();
  const [locOpen, setLocOpen] = useState(false);
  const previewing = useAdhanPlaying();

  if (!prefs) return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <SectionTitle icon={User}>{t("account")}</SectionTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <div className="size-14 overflow-hidden rounded-full">
              <UserAvatar name={session?.user.name} image={session?.user.image} />
            </div>
            <div className="min-w-0">
              <div className="truncate font-bold">{session?.user.name}</div>
              <div className="truncate text-sm text-muted-foreground">{session?.user.email}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle icon={Palette}>{t("appearance")}</SectionTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Row label={t("theme")}>
              <Segmented<Theme>
                size="sm"
                value={mounted ? theme : "system"}
                onChange={setTheme}
                options={[
                  { value: "light", label: <><Sun className="size-4" />{t("themes.light")}</> },
                  { value: "dark", label: <><Moon className="size-4" />{t("themes.dark")}</> },
                  { value: "system", label: <><Monitor className="size-4" />{t("themes.system")}</> },
                ]}
              />
            </Row>
            <Row label={<span className="flex items-center gap-2"><Globe className="size-4" />{t("language")}</span>}>
              <Segmented
                size="sm"
                value={locale}
                onChange={(l) => {
                  update.mutate({ locale: l as "ar" | "en" });
                  router.replace("/gadwly/settings", { locale: l as "ar" | "en" });
                }}
                options={[
                  { value: "ar", label: "العربية" },
                  { value: "en", label: "English" },
                ]}
              />
            </Row>
          </CardContent>
        </Card>

        <Card className="lg:row-span-2">
          <CardHeader className="flex-col items-start">
            <SectionTitle icon={Bell}>{t("notifications")}</SectionTitle>
            <CardDescription>{t("notificationsHint")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border-2 border-ink p-4">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-10 place-items-center rounded-xl",
                    push.state === "subscribed" ? "border-2 border-ink bg-success text-night" : "border-2 border-ink bg-muted text-muted-foreground",
                  )}
                >
                  <BellRing className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">{t("pushTitle")}</div>
                  <div className="text-xs text-muted-foreground">{t(`pushState.${push.state}`)}</div>
                </div>
                {push.state === "subscribed" ? (
                  <Button size="sm" variant="outline" disabled={push.busy} onClick={push.unsubscribe}>
                    {t("pushDisable")}
                  </Button>
                ) : push.state === "unsubscribed" ? (
                  <Button size="sm" disabled={push.busy} onClick={push.subscribe}>
                    {t("pushEnable")}
                  </Button>
                ) : null}
              </div>
              {push.state === "subscribed" && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  disabled={push.testing}
                  onClick={async () => {
                    const r = await push.sendTest().catch(() => ({ ok: false }));
                    if (r.ok) toast.success(t("testSent"));
                    else toast.error(t("testFailed"));
                  }}
                >
                  <Send /> {t("sendTest")}
                </Button>
              )}
              {(push.state === "denied" || push.error) && (
                <p className="mt-3 flex items-start gap-2 rounded-md border-2 border-ink bg-secondary p-3 text-xs font-bold">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  {push.state === "denied" ? t("pushDeniedHint") : t("pushErrorHint")}
                </p>
              )}
            </div>

            <div className="mt-2 divide-y divide-border">
              <Row label={t("prayerNotifications")} hint={t("prayerNotificationsHint")}>
                <Switch checked={prefs.prayerNotifyEnabled} onCheckedChange={(v) => update.mutate({ prayerNotifyEnabled: v })} />
              </Row>
              {prefs.prayerNotifyEnabled && (
                <div className="flex flex-wrap gap-2 py-3">
                  {PRAYERS.map((p) => {
                    const on = prefs[FIELD[p]];
                    return (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={on}
                        onClick={() => update.mutate({ [FIELD[p]]: !on })}
                        className={cn(
                          "rounded-md border-2 px-3.5 py-1.5 text-sm font-black transition-colors",
                          on ? "border-ink bg-prayer text-white shadow-brutal-sm" : "border-ink/30 text-muted-foreground hover:border-ink",
                        )}
                      >
                        {tp(p)}
                      </button>
                    );
                  })}
                </div>
              )}
              <Row label={t("reminderBefore")} hint={t("reminderBeforeHint")}>
                <Select value={String(prefs.prayerReminderMin)} onValueChange={(v) => update.mutate({ prayerReminderMin: Number(v) })}>
                  <SelectTrigger className="w-32">
                    <SelectValue>{(v: string) => (v === "0" ? t("off") : t("minutesBefore", { n: Number(v) }))}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 5, 10, 15, 20, 30].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n === 0 ? t("off") : t("minutesBefore", { n })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Row>
              <Row label={<span className="flex items-center gap-2"><Volume2 className="size-4" />{t("adhanSound")}</span>} hint={t("adhanSoundHint")}>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => (previewing ? stopAdhan() : void playAdhan())}
                  >
                    {previewing ? t("stop") : t("preview")}
                  </Button>
                  <Switch checked={prefs.notificationSoundOn} onCheckedChange={(v) => update.mutate({ notificationSoundOn: v })} />
                </div>
              </Row>
              <Row label={t("focusNotifications")}>
                <Switch checked={prefs.pomodoroNotifyEnabled} onCheckedChange={(v) => update.mutate({ pomodoroNotifyEnabled: v })} />
              </Row>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle icon={MapPin}>{t("prayer")}</SectionTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Row label={t("location")} hint={prefs.cityLabel ?? t("noLocation")}>
              <Button size="sm" variant="outline" onClick={() => setLocOpen(true)}>
                {t("change")}
              </Button>
            </Row>
            <Row label={tPrayer("method")}>
              <Select value={prefs.calcMethod} onValueChange={(v) => update.mutate({ calcMethod: v as CalcMethod })}>
                <SelectTrigger className="w-48">
                  <SelectValue>{(v: CalcMethod) => t(`methods.${v}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {CALC_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {t(`methods.${m}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Row>
            <Row label={tPrayer("madhab")}>
              <Select value={prefs.madhab} onValueChange={(v) => update.mutate({ madhab: v as MadhabName })}>
                <SelectTrigger className="w-48">
                  <SelectValue>{(v: MadhabName) => tPrayer(`madhabs.${v}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {MADHABS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {tPrayer(`madhabs.${m}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Row>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle icon={Target}>{t("goals")}</SectionTitle>
          </CardHeader>
          <CardContent>
            <Row label={t("dailyFocusGoal")}>
              <Select value={String(prefs.dailyFocusGoalMin)} onValueChange={(v) => update.mutate({ dailyFocusGoalMin: Number(v) })}>
                <SelectTrigger className="w-40">
                  <SelectValue>{(v: string) => formatMinutes(Number(v), locale)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[30, 60, 90, 120, 180, 240, 300, 360, 480].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {formatMinutes(n, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Row>
          </CardContent>
        </Card>
      </div>
      <LocationDialog open={locOpen} onOpenChange={setLocOpen} />
    </>
  );
}
