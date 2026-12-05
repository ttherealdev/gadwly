import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Linking, Pressable, Switch, View } from "react-native";
import Constants from "expo-constants";
import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Calculator, Globe, LogOut, MapPin, Moon, Navigation, Palette, Send, Target } from "lucide-react-native";
import { Button, Card, Field, IconBadge, ListRow, PageHeader, Screen, Segmented, Sheet, Txt } from "~/components/ui";
import { authClient } from "~/lib/auth";
import { useTRPC } from "~/lib/trpc";
import { useI18n, type Lang } from "~/lib/i18n";
import { usePrefs } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { useThemeMode, type ThemeMode } from "~/lib/theme-mode";
import { countScheduled, getPermission, requestPermission, sendTest } from "~/lib/notifications";
import { CALC_METHODS, PRAYERS, type CalcMethod } from "@shared/prayer";
import { CITIES } from "@shared/cities";

const FIELD = { Fajr: "notifyFajr", Dhuhr: "notifyDhuhr", Asr: "notifyAsr", Maghrib: "notifyMaghrib", Isha: "notifyIsha" } as const;
const GOALS = [60, 120, 180, 240, 360];

function Row({ label, children, first }: { label: string; children: React.ReactNode; first?: boolean }) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderTopWidth: first ? 0 : 1.5,
        borderTopColor: c.ink + "22",
        gap: 12,
      }}
    >
      <Txt weight="bold" style={{ flex: 1 }}>{label}</Txt>
      {children}
    </View>
  );
}

function Section({ icon, title, bg, children }: { icon: React.ReactNode; title: string; bg: string; children: React.ReactNode }) {
  return (
    <Card style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <IconBadge bg={bg}>{icon}</IconBadge>
        <Txt weight="display" size={22}>{title}</Txt>
      </View>
      {children}
    </Card>
  );
}

export default function Settings() {
  const { t, lang, setLang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const { mode, setMode } = useThemeMode();
  const { data: prefs } = usePrefs();
  const [granted, setGranted] = useState<boolean | null>(null);
  const [scheduled, setScheduled] = useState(0);
  const [sheet, setSheet] = useState<"location" | "method" | null>(null);
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const key = trpc.preferences.get.queryKey();
  const update = useMutation(
    trpc.preferences.update.mutationOptions({
      onMutate: async (patch) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) => (old ? { ...old, ...patch } : old));
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () => qc.invalidateQueries({ queryKey: key }),
    }),
  );

  const refresh = useCallback(() => {
    void getPermission().then(setGranted);
    void countScheduled().then(setScheduled);
  }, []);
  useFocusEffect(refresh);
  useEffect(() => {
    const id = setTimeout(refresh, 1500); // after the scheduler re-runs on pref changes
    return () => clearTimeout(id);
  }, [prefs, refresh]);

  const cities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? CITIES.filter((x) => x.ar.includes(q) || x.en.toLowerCase().includes(q)) : CITIES;
  }, [query]);

  async function changeLang(l: Lang) {
    const needsRestart = await setLang(l);
    update.mutate({ locale: l });
    if (needsRestart) Alert.alert(t("settings.language"), t("settings.languageRestart"));
  }

  async function useGps() {
    setLocating(true);
    try {
      const { granted: ok } = await Location.requestForegroundPermissionsAsync();
      if (!ok) return Alert.alert(t("prayer.denied"));
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync(pos.coords).catch(() => []);
      update.mutate({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        cityLabel: place?.city ?? place?.region ?? null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      setSheet(null);
    } catch {
      Alert.alert(t("common.error"));
    } finally {
      setLocating(false);
    }
  }

  return (
    <>
      <Screen>
        <PageHeader title={t("settings.title")} back />

        <Section icon={<Palette size={20} color="#0b0b0b" />} title={t("more.appearance")} bg="#cbbcff">
          <Row label={t("settings.theme")} first>
            <View style={{ width: 210 }}>
              <Segmented<ThemeMode>
                value={mode}
                onChange={setMode}
                options={[
                  { value: "light", label: t("theme.light") },
                  { value: "dark", label: t("theme.dark") },
                  { value: "system", label: t("theme.system") },
                ]}
              />
            </View>
          </Row>
          <Row label={t("settings.language")}>
            <View style={{ width: 170 }}>
              <Segmented<Lang> value={lang} onChange={changeLang} options={[{ value: "ar", label: "العربية" }, { value: "en", label: "English" }]} />
            </View>
          </Row>
        </Section>

        <Section icon={<Bell size={20} color="#0b0b0b" />} title={t("settings.notifications")} bg="#ffe14d">
          <Txt muted size={13} style={{ marginBottom: 6 }}>{t("settings.notificationsHint")}</Txt>
          {granted === false ? (
            <View style={{ gap: 8, marginBottom: 8 }}>
              <Button title={t("settings.enable")} onPress={async () => setGranted(await requestPermission())} />
              <Pressable onPress={() => Linking.openSettings()}>
                <Txt size={13} weight="bold" style={{ textAlign: "center", textDecorationLine: "underline" }}>{t("settings.openSettings")}</Txt>
              </Pressable>
            </View>
          ) : (
            <Txt size={12} weight="bold" color={c.success} style={{ marginBottom: 4 }}>✓ {t("settings.scheduled", { n: scheduled })}</Txt>
          )}
          {prefs && (
            <>
              <Row label={t("settings.notifications")} first>
                <Switch value={prefs.prayerNotifyEnabled} onValueChange={(v) => update.mutate({ prayerNotifyEnabled: v })} trackColor={{ true: c.success, false: c.mutedBg }} thumbColor={c.card} />
              </Row>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, paddingVertical: 10 }}>
                {PRAYERS.map((p) => {
                  const on = prefs[FIELD[p]];
                  return (
                    <Pressable
                      key={p}
                      onPress={() => update.mutate({ [FIELD[p]]: !on })}
                      style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 2, borderColor: on ? c.ink : c.ink + "40", backgroundColor: on ? c.prayer : "transparent" }}
                    >
                      <Txt weight="bold" size={13} color={on ? "#fff" : c.muted}>{t(`prayers.${p}`)}</Txt>
                    </Pressable>
                  );
                })}
              </View>
              <Row label={t("settings.adhanSound")}>
                <Switch value={prefs.notificationSoundOn} onValueChange={(v) => update.mutate({ notificationSoundOn: v })} trackColor={{ true: c.success, false: c.mutedBg }} thumbColor={c.card} />
              </Row>
              <View style={{ borderTopWidth: 1.5, borderTopColor: c.ink + "22", paddingVertical: 12, gap: 10 }}>
                <Txt weight="bold">{t("settings.reminder")}</Txt>
                <Segmented
                  value={String(prefs.prayerReminderMin)}
                  onChange={(v) => update.mutate({ prayerReminderMin: Number(v) })}
                  options={[0, 5, 10, 15, 30].map((n) => ({ value: String(n), label: n === 0 ? t("settings.off") : t("settings.minBefore", { n }) }))}
                />
              </View>
              <Button title={t("settings.test")} variant="secondary" icon={<Send size={16} color={c.night} />} onPress={() => void sendTest(lang)} />
            </>
          )}
        </Section>

        {prefs && (
          <Section icon={<Moon size={20} color="#fff" />} title={t("settings.prayer")} bg={c.prayer}>
            <ListRow first icon={<MapPin size={20} color={c.text} />} title={t("settings.location")} hint={prefs.cityLabel ?? t("prayer.setLocation")} onPress={() => setSheet("location")} />
            <ListRow icon={<Calculator size={20} color={c.text} />} title={t("settings.method")} hint={t(`settings.methods.${(prefs.calcMethod as CalcMethod) ?? "Egyptian"}`)} onPress={() => setSheet("method")} />
            <Row label={t("settings.madhab")}>
              <View style={{ width: 170 }}>
                <Segmented
                  value={prefs.madhab}
                  onChange={(v) => update.mutate({ madhab: v as "Shafi" | "Hanafi" })}
                  options={[
                    { value: "Shafi", label: t("settings.madhabs.Shafi") },
                    { value: "Hanafi", label: t("settings.madhabs.Hanafi") },
                  ]}
                />
              </View>
            </Row>
          </Section>
        )}

        {prefs && (
          <Section icon={<Target size={20} color="#0b0b0b" />} title={t("settings.goal")} bg="#2fd48a">
            <Segmented
              value={String(prefs.dailyFocusGoalMin)}
              onChange={(v) => update.mutate({ dailyFocusGoalMin: Number(v) })}
              options={GOALS.map((g) => ({ value: String(g), label: lang === "ar" ? `${g / 60} س` : `${g / 60}h` }))}
            />
          </Section>
        )}

        <Button title={t("settings.signOut")} variant="danger" icon={<LogOut size={16} color={c.night} />} onPress={() => void authClient.signOut().then(() => qc.clear())} />
        <Txt muted size={12} style={{ textAlign: "center" }}>
          <Globe size={12} color={c.muted} /> {t("settings.version")} {Constants.expoConfig?.version}
        </Txt>
      </Screen>

      <Sheet open={sheet === "location"} onClose={() => setSheet(null)} title={t("location.title")}>
        <Button title={locating ? t("prayer.locating") : t("location.gps")} variant="prayer" loading={locating} icon={<Navigation size={18} color="#fff" />} onPress={useGps} />
        <Field value={query} onChangeText={setQuery} placeholder={t("location.search")} />
        {cities.map((x) => (
          <ListRow
            key={x.id}
            title={x[lang]}
            hint={lang === "ar" ? x.en : x.ar}
            onPress={() => {
              update.mutate({ latitude: x.lat, longitude: x.lon, cityLabel: x[lang], timezone: x.tz, calcMethod: x.method as CalcMethod });
              setSheet(null);
            }}
          />
        ))}
      </Sheet>

      <Sheet open={sheet === "method"} onClose={() => setSheet(null)} title={t("settings.method")}>
        {CALC_METHODS.map((m, i) => (
          <ListRow
            key={m}
            first={i === 0}
            title={t(`settings.methods.${m}`)}
            right={prefs?.calcMethod === m ? <Txt weight="bold" color={c.success}>✓</Txt> : <View />}
            onPress={() => {
              update.mutate({ calcMethod: m });
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
    </>
  );
}
