import { I18nManager, useColorScheme } from "react-native";

/**
 * Neo-brutalist tokens, matching the website (src/app/[locale]/globals.css).
 * `ink` = outlines/shadows (flips in dark mode); `night` = constant black for
 * text on bright accents.
 */
const light = {
  background: "#fdf3d8",
  card: "#ffffff",
  text: "#0b0b0b",
  muted: "#5d5546",
  mutedBg: "#f5ebcf",
  border: "#0b0b0b",
  ink: "#0b0b0b",
  night: "#0b0b0b",
  input: "#0b0b0b",
  primary: "#ff5c39", // orange
  onPrimary: "#0b0b0b",
  primarySoft: "#ffe14d", // yellow (active / highlight)
  secondary: "#ffe14d",
  accent: "#cbbcff",
  success: "#2fd48a",
  successSoft: "#c9f5df",
  warning: "#ffe14d",
  warningSoft: "#fff3b0",
  danger: "#ff4545",
  prayer: "#4d7cff",
  prayerSoft: "#dce5ff",
  amber: "#ff9f1c",
};

const dark: typeof light = {
  ...light,
  background: "#141311",
  card: "#1f1d1a",
  text: "#f6efdf",
  muted: "#b9b09e",
  mutedBg: "#2a2723",
  border: "#f6efdf",
  ink: "#f6efdf",
  input: "#f6efdf",
  successSoft: "#1d3a2c",
  warningSoft: "#3a3418",
  prayerSoft: "#1f2a4d",
};

export type Palette = typeof light;

export function useColors(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export const radius = { sm: 6, md: 8, lg: 12, xl: 16 };
export const BORDER = 2.5;

/** Hard-shadow offset; points down-left in RTL like the website. */
export function shadowOffset(size = 4) {
  return { x: I18nManager.isRTL ? -size : size, y: size };
}

export const font = {
  regular: "Cairo_400Regular",
  medium: "Cairo_600SemiBold",
  semibold: "Cairo_700Bold",
  bold: "Cairo_900Black",
  display: "Lalezar_400Regular",
};
