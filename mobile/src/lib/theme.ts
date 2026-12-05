import { useColorScheme } from "react-native";

const light = {
  background: "#f6f7fb",
  card: "#ffffff",
  text: "#1b2134",
  muted: "#6b7285",
  border: "#e6e8f0",
  input: "#dfe2ec",
  primary: "#4263eb",
  primarySoft: "#e8edff",
  onPrimary: "#ffffff",
  success: "#2f9e6e",
  successSoft: "#e3f6ee",
  warning: "#f59f00",
  warningSoft: "#fff4db",
  danger: "#e03131",
  prayer: "#0c8f87",
  prayerSoft: "#e2f5f3",
  amber: "#e67700",
};

const dark: typeof light = {
  background: "#14161d",
  card: "#1c1f29",
  text: "#eef0f6",
  muted: "#9aa1b5",
  border: "#2c303d",
  input: "#343949",
  primary: "#748ffc",
  primarySoft: "#252d4d",
  onPrimary: "#10131c",
  success: "#4cc38a",
  successSoft: "#1d3229",
  warning: "#fcc419",
  warningSoft: "#3a3118",
  danger: "#ff6b6b",
  prayer: "#38d9c9",
  prayerSoft: "#163331",
  amber: "#ffa94d",
};

export type Palette = typeof light;

export function useColors(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export const radius = { sm: 10, md: 14, lg: 20, xl: 28 };

export const font = {
  regular: "IBMPlexSansArabic_400Regular",
  medium: "IBMPlexSansArabic_500Medium",
  semibold: "IBMPlexSansArabic_600SemiBold",
  bold: "IBMPlexSansArabic_700Bold",
};
