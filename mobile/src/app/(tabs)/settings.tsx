import { useCallback, useEffect, useState } from "react";
import { Alert, Image, Linking, Pressable, Switch, View } from "react-native";
import Constants from "expo-constants";
import { useFocusEffect } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Globe, LogOut, ExternalLink, Send } from "lucide-react-native";
import {
  Button,
  Card,
  Screen,
  Segmented,
  SectionTitle,
  Txt,
} from "~/components/ui";
import { authClient } from "~/lib/auth";
import { useTRPC } from "~/lib/trpc";
import { useI18n, type Lang } from "~/lib/i18n";
import { usePrefs } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import { API_URL } from "~/lib/config";
import {
  countScheduled,
  getPermission,
  requestPermission,
  sendTest,
} from "~/lib/notifications";
import { PRAYERS } from "@shared/prayer";

const FIELD = {
  Fajr: "notifyFajr",
  Dhuhr: "notifyDhuhr",
  Asr: "notifyAsr",
  Maghrib: "notifyMaghrib",
  Isha: "notifyIsha",
} as const;

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: c.border,
        gap: 12,
      }}
    >
      <Txt weight="medium" style={{ flex: 1 }}>
        {label}
      </Txt>
      {children}
    </View>
  );
}

export default function Settings() {
  const { t, lang, setLang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const { data: session } = authClient.useSession();
  const { data: prefs } = usePrefs();
  const [granted, setGranted] = useState<boolean | null>(null);
  const [scheduled, setScheduled] = useState(0);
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
    })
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

  async function changeLang(l: Lang) {
    const needsRestart = await setLang(l);
    update.mutate({ locale: l });
    if (needsRestart)
      Alert.alert(t("settings.language"), t("settings.languageRestart"));
  }

  return (
    <Screen>
      <Txt weight="display" size={34}>
        {t("settings.title")}
      </Txt>

      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {session?.user.image ? (
          <Image
            source={{ uri: session.user.image }}
            style={{ width: 52, height: 52, borderRadius: 26 }}
          />
        ) : (
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: c.primarySoft,
            }}
          />
        )}
        <View style={{ flex: 1 }}>
          <Txt weight="bold" size={17}>
            {session?.user.name}
          </Txt>
          <Txt muted size={13}>
            {session?.user.email}
          </Txt>
        </View>
      </Card>

      <Card>
        <SectionTitle right={<Bell size={18} color={c.primary} />}>
          {t("settings.notifications")}
        </SectionTitle>
        <Txt muted size={13} style={{ marginBottom: 10 }}>
          {t("settings.notificationsHint")}
        </Txt>
        {granted === false ? (
          <View style={{ gap: 8, marginBottom: 8 }}>
            <Button
              title={t("settings.enable")}
              onPress={async () => setGranted(await requestPermission())}
            />
            <Pressable onPress={() => Linking.openSettings()}>
              <Txt size={13} color={c.primary} style={{ textAlign: "center" }}>
                {t("settings.openSettings")}
              </Txt>
            </Pressable>
          </View>
        ) : (
          <Txt size={12} color={c.success} style={{ marginBottom: 6 }}>
            ✓ {t("settings.scheduled", { n: scheduled })}
          </Txt>
        )}
        {prefs && (
          <>
            <Row label={t("settings.notifications")}>
              <Switch
                value={prefs.prayerNotifyEnabled}
                onValueChange={(v) => update.mutate({ prayerNotifyEnabled: v })}
                trackColor={{ true: c.primary }}
              />
            </Row>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                paddingVertical: 10,
              }}
            >
              {PRAYERS.map((p) => {
                const on = prefs[FIELD[p]];
                return (
                  <Pressable
                    key={p}
                    onPress={() => update.mutate({ [FIELD[p]]: !on })}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: on ? c.prayer : c.border,
                      backgroundColor: on ? c.prayer : "transparent",
                    }}
                  >
                    <Txt
                      weight="semibold"
                      size={13}
                      color={on ? "#fff" : c.muted}
                    >
                      {t(`prayers.${p}`)}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
            <Row label={t("settings.adhanSound")}>
              <Switch
                value={prefs.notificationSoundOn}
                onValueChange={(v) => update.mutate({ notificationSoundOn: v })}
                trackColor={{ true: c.primary }}
              />
            </Row>
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: c.border,
                paddingVertical: 12,
                gap: 10,
              }}
            >
              <Txt weight="medium">{t("settings.reminder")}</Txt>
              <Segmented
                value={String(prefs.prayerReminderMin)}
                onChange={(v) =>
                  update.mutate({ prayerReminderMin: Number(v) })
                }
                options={[0, 5, 10, 15, 30].map((n) => ({
                  value: String(n),
                  label:
                    n === 0
                      ? t("settings.off")
                      : t("settings.minBefore", { n }),
                }))}
              />
            </View>
            <Button
              title={t("settings.test")}
              variant="secondary"
              icon={<Send size={16} color={c.primary} />}
              onPress={() => void sendTest(lang)}
            />
          </>
        )}
      </Card>

      <Card>
        <SectionTitle right={<Globe size={18} color={c.primary} />}>
          {t("settings.language")}
        </SectionTitle>
        <Segmented<Lang>
          value={lang}
          onChange={changeLang}
          options={[
            { value: "ar", label: "العربية" },
            { value: "en", label: "English" },
          ]}
        />
      </Card>

      <Card style={{ gap: 10 }}>
        <Button
          title={t("settings.web")}
          variant="outline"
          icon={<ExternalLink size={16} color={c.text} />}
          onPress={() => Linking.openURL(API_URL)}
        />
        <Button
          title={t("settings.signOut")}
          variant="danger"
          icon={<LogOut size={16} color={c.night} />}
          onPress={() => void authClient.signOut().then(() => qc.clear())}
        />
      </Card>
      <Txt muted size={12} style={{ textAlign: "center" }}>
        {t("settings.version")} {Constants.expoConfig?.version}
      </Txt>
    </Screen>
  );
}
