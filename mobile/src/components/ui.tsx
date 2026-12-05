import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { font, radius, useColors } from "~/lib/theme";

type Weight = "regular" | "medium" | "semibold" | "bold";

export function Txt({
  weight = "regular",
  size = 15,
  color,
  muted,
  style,
  ...props
}: TextProps & { weight?: Weight; size?: number; color?: string; muted?: boolean }) {
  const c = useColors();
  return (
    <Text
      {...props}
      style={[
        { fontFamily: font[weight], fontSize: size, color: color ?? (muted ? c.muted : c.text), textAlign: "auto", writingDirection: "auto" },
        style,
      ]}
    />
  );
}

export function Screen({
  children,
  refreshing,
  onRefresh,
  scroll = true,
  contentStyle,
  ...props
}: ScrollViewProps & { refreshing?: boolean; onRefresh?: () => void; scroll?: boolean; contentStyle?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100, paddingHorizontal: 18 };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.background }, pad, contentStyle]}>{children}</View>;
  return (
    <ScrollView
      {...props}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[pad, { gap: 16 }, contentStyle]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.primary} /> : undefined}
    >
      {children}
    </ScrollView>
  );
}

export function Card({ style, ...props }: ViewProps) {
  const c = useColors();
  return (
    <View
      {...props}
      style={[
        { backgroundColor: c.card, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: 16 },
        style,
      ]}
    />
  );
}

type BtnVariant = "primary" | "secondary" | "outline" | "ghost" | "prayer" | "danger";

export function Button({
  title,
  variant = "primary",
  icon,
  loading,
  size = "md",
  style,
  disabled,
  onPress,
  ...props
}: Omit<PressableProps, "style"> & {
  title: string;
  variant?: BtnVariant;
  icon?: React.ReactNode;
  loading?: boolean;
  size?: "md" | "lg" | "sm";
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg: Record<BtnVariant, string> = {
    primary: c.primary,
    secondary: c.primarySoft,
    outline: c.card,
    ghost: "transparent",
    prayer: c.prayer,
    danger: c.danger,
  };
  const fg: Record<BtnVariant, string> = {
    primary: c.onPrimary,
    secondary: c.primary,
    outline: c.text,
    ghost: c.text,
    prayer: "#fff",
    danger: "#fff",
  };
  const h = size === "lg" ? 54 : size === "sm" ? 36 : 46;
  return (
    <Pressable
      {...props}
      disabled={disabled || loading}
      onPress={(e) => {
        void Haptics.selectionAsync();
        onPress?.(e);
      }}
      style={({ pressed }) => [
        {
          height: h,
          paddingHorizontal: size === "sm" ? 14 : 20,
          borderRadius: size === "sm" ? 10 : radius.md,
          backgroundColor: bg[variant],
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg[variant]} /> : icon}
      {title ? (
        <Txt weight="semibold" size={size === "lg" ? 17 : size === "sm" ? 13 : 15} color={fg[variant]}>
          {title}
        </Txt>
      ) : null}
    </Pressable>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
      <Txt weight="bold" size={17}>
        {children}
      </Txt>
      {right}
    </View>
  );
}

export function ProgressBar({ value, color, style }: { value: number; color?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: "hidden" }, style]}>
      <View style={{ width: `${Math.round(Math.min(1, Math.max(0, value || 0)) * 100)}%`, height: "100%", backgroundColor: color ?? c.primary, borderRadius: 3 }} />
    </View>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", backgroundColor: c.border, borderRadius: 12, padding: 3 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(o.value);
            }}
            style={{ flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: "center", backgroundColor: active ? c.card : "transparent" }}
          >
            <Txt weight="semibold" size={13} color={active ? c.text : c.muted}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Center({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 }, style]}>{children}</View>;
}

export function Loading() {
  const c = useColors();
  return (
    <Center>
      <ActivityIndicator color={c.primary} size="large" />
    </Center>
  );
}

export const mono: TextStyle = { fontVariant: ["tabular-nums"], writingDirection: "ltr" };
