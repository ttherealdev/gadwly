import { Tabs } from "expo-router/js-tabs";
import { Dock } from "~/components/dock";
import { usePrayerScheduler } from "~/lib/hooks";

export default function TabsLayout() {
  usePrayerScheduler();
  return (
    <Tabs tabBar={(props) => <Dock {...props} />} screenOptions={{ headerShown: false, animation: "shift" }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="planner" />
      <Tabs.Screen name="prayer" />
      <Tabs.Screen name="focus" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}

// Render an error screen instead of crashing the app (expo-router convention).
export { ErrorScreen as ErrorBoundary } from "~/components/error-screen";
