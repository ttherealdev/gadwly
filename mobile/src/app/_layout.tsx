import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { Stack, ThemeProvider, DarkTheme, DefaultTheme } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
  Cairo_900Black,
} from "@expo-google-fonts/cairo";
import { Lalezar_400Regular } from "@expo-google-fonts/lalezar";
import { I18nProvider, useI18n } from "~/lib/i18n";
import { TRPCProvider, queryClient, trpcClient } from "~/lib/trpc";
import { authClient } from "~/lib/auth";
import { useColors } from "~/lib/theme";

void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { ready } = useI18n();
  const { data: session, isPending } = authClient.useSession();
  const c = useColors();
  const [fontsLoaded] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_900Black,
    Lalezar_400Regular,
  });
  const loading = !ready || !fontsLoaded || isPending;

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  const signedIn = !!session?.user;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: c.background },
      }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="plan/[id]"
          options={{ animation: "slide_from_right" }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider value={scheme === "dark" ? DarkTheme : DefaultTheme}>
          <QueryClientProvider client={queryClient}>
            <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
              <I18nProvider>
                <StatusBar style="auto" />
                <RootStack />
              </I18nProvider>
            </TRPCProvider>
          </QueryClientProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Render an error screen instead of crashing the app (expo-router convention).
export { ErrorScreen as ErrorBoundary } from "~/components/error-screen";
