import { useEffect, useMemo, useState } from "react";
import { Alert, View } from "react-native";
import * as Location from "expo-location";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pause, Play, Navigation } from "lucide-react-native";
import { Button, Card, Screen, SectionTitle, Txt, mono } from "~/components/ui";
import { NextPrayerHero } from "~/components/next-prayer";
import { useTRPC } from "~/lib/trpc";
import { useI18n } from "~/lib/i18n";
import { usePrayer, usePrefs } from "~/lib/hooks";
import { useColors } from "~/lib/theme";
import {
  PRAYERS,
  TIME_KEYS,
  formatClock,
  getDayTimes,
  getQibla,
} from "@shared/prayer";

function Qibla({ lat, lon }: { lat: number; lon: number }) {
  const { t } = useI18n();
  const c = useColors();
  const bearing = getQibla(lat, lon);
  const [heading, setHeading] = useState<number | null>(null);
  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    void Location.watchHeadingAsync((h) =>
      setHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading)
    )
      .then((s) => (sub = s))
      .catch(() => {});
    return () => sub?.remove();
  }, []);
  const rel = heading == null ? bearing : (bearing - heading + 360) % 360;
  const aligned = heading != null && Math.min(rel, 360 - rel) < 5;
  return (
    <View style={{ alignItems: "center", gap: 10 }}>
      <View
        style={{
          width: 200,
          height: 200,
          borderRadius: 100,
          borderWidth: 4,
          borderColor: aligned ? c.success : c.border,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            transform: [{ rotate: `${rel}deg` }],
            alignItems: "center",
            height: 170,
            justifyContent: "flex-start",
          }}
        >
          <Txt size={26}>🕋</Txt>
          <View
            style={{
              width: 6,
              height: 60,
              borderRadius: 3,
              backgroundColor: aligned ? c.success : c.prayer,
            }}
          />
        </View>
        <View
          style={{
            position: "absolute",
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: c.text,
          }}
        />
      </View>
      <Txt weight="semibold" style={mono}>
        {bearing.toFixed(1)}°
      </Txt>
      <Txt muted size={13}>
        {aligned ? t("prayer.facing") : t("prayer.qiblaHint")}
      </Txt>
    </View>
  );
}

export default function Prayer() {
  const { t, lang } = useI18n();
  const c = useColors();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const prefs = usePrefs();
  const { settings, times, next, now } = usePrayer();
  const [locating, setLocating] = useState(false);
  const player = useAudioPlayer(
    require("../../../assets/sounds/adhan-full.mp3")
  );
  const status = useAudioPlayerStatus(player);
  const update = useMutation(
    trpc.preferences.update.mutationOptions({
      onSuccess: () =>
        qc.invalidateQueries({ queryKey: trpc.preferences.get.queryKey() }),
    })
  );

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  const week = useMemo(() => {
    if (!settings) return [];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return { d, times: getDayTimes(settings, d) };
    });
  }, [settings]);

  async function locate() {
    setLocating(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return Alert.alert(t("prayer.denied"));
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const [place] = await Location.reverseGeocodeAsync(pos.coords).catch(
        () => []
      );
      await update.mutateAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        cityLabel: place?.city ?? place?.region ?? null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    } catch {
      Alert.alert(t("common.error"));
    } finally {
      setLocating(false);
    }
  }

  if (!settings) {
    return (
      <Screen>
        <Txt weight="display" size={34}>
          {t("prayer.title")}
        </Txt>
        <Card style={{ alignItems: "center", gap: 14, paddingVertical: 32 }}>
          <MapPin size={44} color={c.prayer} />
          <Txt muted style={{ textAlign: "center" }}>
            {t("prayer.needLocation")}
          </Txt>
          <Button
            title={locating ? t("prayer.locating") : t("prayer.useGps")}
            variant="prayer"
            loading={locating}
            onPress={locate}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      refreshing={prefs.isRefetching}
      onRefresh={() => void prefs.refetch()}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Txt weight="display" size={34}>
          {t("prayer.title")}
        </Txt>
        <Button
          size="sm"
          variant="outline"
          title={prefs.data?.cityLabel ?? t("prayer.setLocation")}
          icon={<Navigation size={14} color={c.text} />}
          loading={locating}
          onPress={locate}
        />
      </View>
      <NextPrayerHero big />
      <Button
        variant="secondary"
        title={status.playing ? t("prayer.stop") : t("prayer.preview")}
        icon={
          status.playing ? (
            <Pause size={18} color={c.primary} />
          ) : (
            <Play size={18} color={c.primary} />
          )
        }
        onPress={() => {
          if (status.playing) {
            player.pause();
            void player.seekTo(0);
          } else player.play();
        }}
      />
      <Card style={{ gap: 6 }}>
        {times &&
          TIME_KEYS.map((k) => {
            const isNext = next?.key === k;
            const past = times[k].getTime() < now.getTime() && !isNext;
            return (
              <View
                key={k}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  backgroundColor: isNext ? c.prayer : "transparent",
                  opacity: past ? 0.5 : 1,
                }}
              >
                <Txt weight="semibold" color={isNext ? "#fff" : undefined}>
                  {t(`prayers.${k}` as never)}
                </Txt>
                <Txt weight="bold" color={isNext ? "#fff" : undefined}>
                  {formatClock(times[k], lang)}
                </Txt>
              </View>
            );
          })}
      </Card>
      <Card>
        <SectionTitle>{t("prayer.qibla")}</SectionTitle>
        <Qibla lat={settings.latitude} lon={settings.longitude} />
      </Card>
      <Card>
        <SectionTitle>{t("prayer.week")}</SectionTitle>
        {week.map(({ d, times: tt }, i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              paddingVertical: 8,
              borderTopWidth: i ? 1 : 0,
              borderTopColor: c.border,
            }}
          >
            <Txt
              weight={i === 0 ? "bold" : "regular"}
              size={12}
              style={{ width: 54 }}
              color={i === 0 ? c.prayer : undefined}
            >
              {i === 0
                ? t("prayer.todayShort")
                : new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", {
                    weekday: "short",
                  }).format(d)}
            </Txt>
            {PRAYERS.map((p) => (
              <Txt key={p} size={12} style={{ flex: 1, textAlign: "center" }}>
                {formatClock(tt[p], lang).replace(/\s?(ص|م|AM|PM)/, "")}
              </Txt>
            ))}
          </View>
        ))}
      </Card>
    </Screen>
  );
}
