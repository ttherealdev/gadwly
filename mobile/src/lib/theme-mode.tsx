import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Appearance } from "react-native";
import * as SecureStore from "expo-secure-store";

export type ThemeMode = "light" | "dark" | "system";
const KEY = "gadwly.theme";

const Ctx = createContext<{ mode: ThemeMode; setMode: (m: ThemeMode) => void } | null>(null);

/**
 * Light / dark / follow-system. Overrides the OS scheme through
 * Appearance.setColorScheme, so every useColorScheme() (and useColors) follows.
 */
export function ThemeModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    void SecureStore.getItemAsync(KEY).then((v) => {
      const m = v === "light" || v === "dark" ? v : "system";
      setModeState(m);
      Appearance.setColorScheme(m === "system" ? "unspecified" : m);
    });
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    Appearance.setColorScheme(m === "system" ? "unspecified" : m);
    void SecureStore.setItemAsync(KEY, m);
  }, []);

  return <Ctx.Provider value={{ mode, setMode }}>{children}</Ctx.Provider>;
}

export function useThemeMode() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useThemeMode outside ThemeModeProvider");
  return c;
}
