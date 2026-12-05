import { NativeTabs } from "expo-router/native-tabs";
import { useI18n } from "~/lib/i18n";
import { useColors } from "~/lib/theme";
import { usePrayerScheduler } from "~/lib/hooks";

export default function TabsLayout() {
  const { t } = useI18n();
  const c = useColors();
  usePrayerScheduler();

  return (
    <NativeTabs backgroundColor={c.card} indicatorColor={c.secondary} iconColor={{ default: c.muted, selected: c.night }} labelStyle={{ default: { color: c.muted, fontWeight: "700" }, selected: { color: c.text, fontWeight: "900" } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t("tabs.today")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="planner">
        <NativeTabs.Trigger.Label>{t("tabs.planner")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="checklist" md="checklist" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="prayer">
        <NativeTabs.Trigger.Label>{t("tabs.prayer")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="moon.stars.fill" md="mosque" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="focus">
        <NativeTabs.Trigger.Label>{t("tabs.focus")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="timer" md="timer" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t("tabs.settings")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape.fill" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

// Render an error screen instead of crashing the app (expo-router convention).
export { ErrorScreen as ErrorBoundary } from "~/components/error-screen";
