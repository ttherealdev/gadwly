import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { Stack, ThemeProvider, DarkTheme, DefaultTheme } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold, Cairo_900Black } from "@expo-google-fonts/cairo";
import { Lalezar_400Regular } from "@expo-google-fonts/lalezar";
import { I18nProvider, useI18n } from "~/lib/i18n";
import { TRPCProvider, queryClient, trpcClient } from "~/lib/trpc";
import { authClient } from "~/lib/auth";
import { useColors } from "~/lib/theme";
import { ThemeModeProvider } from "~/lib/theme-mode";

void SplashScreen.preventAutoHideAsync();

const slide = { animation: "slide_from_right" } as const;

function RootStack() {
  const { ready } = useI18n();
  const { data: session, isPending } = authClient.useSession();
  const c = useColors();
  const [fontsLoaded] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold, Cairo_900Black, Lalezar_400Regular });
  const loading = !ready || !fontsLoaded || isPending;

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  const signedIn = !!session?.user;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="plan/[id]" options={slide} />
        <Stack.Screen name="settings" options={slide} />
        <Stack.Screen name="schedule" options={slide} />
        <Stack.Screen name="exams" options={slide} />
        <Stack.Screen name="stats" options={slide} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

function Themed({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === "dark" ? DarkTheme : DefaultTheme}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      {children}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
            <I18nProvider>
              <ThemeModeProvider>
                <Themed>
                  <RootStack />
                </Themed>
              </ThemeModeProvider>
            </I18nProvider>
          </TRPCProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Render an error screen instead of crashing the app (expo-router convention).
export { ErrorScreen as ErrorBoundary } from "~/components/error-screen";
