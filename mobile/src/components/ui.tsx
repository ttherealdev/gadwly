import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  type TextInputProps,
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
import { router } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { I18nManager } from "react-native";
import { BORDER, font, radius, shadowOffset, useColors } from "~/lib/theme";

type Weight = "regular" | "medium" | "semibold" | "bold" | "display";

export function Txt({
  weight = "regular",
  size = 15,
  color,
  muted,
  style,
  ...props
}: TextProps & {
  weight?: Weight;
  size?: number;
  color?: string;
  muted?: boolean;
}) {
  const c = useColors();
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: font[weight],
          fontSize: size,
          color: color ?? (muted ? c.muted : c.text),
          textAlign: "auto",
          writingDirection: "auto",
        },
        weight === "display" && { lineHeight: size * 1.35 },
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
}: ScrollViewProps & {
  refreshing?: boolean;
  onRefresh?: () => void;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const pad = {
    paddingTop: insets.top + 12,
    paddingBottom: insets.bottom + 120,
    paddingHorizontal: 18,
  };
  if (!scroll)
    return (
      <View
        style={[{ flex: 1, backgroundColor: c.background }, pad, contentStyle]}
      >
        {children}
      </View>
    );
  return (
    <ScrollView
      {...props}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[pad, { gap: 18 }, contentStyle]}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={c.primary}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

/**
 * Neo-brutalist box: ink outline + hard offset shadow. RN shadows always blur
 * (and Android only has elevation), so the shadow is a solid ink layer behind.
 * Layout props (margin/flex/width) go on the outer wrapper, the rest inside.
 */
export function BrutalBox({
  children,
  style,
  bg,
  shadow = 4,
  r = radius.lg,
  pressed,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  bg?: string;
  shadow?: number;
  r?: number;
  pressed?: boolean;
}) {
  const c = useColors();
  const o = shadowOffset(shadow);
  const flat = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
  const {
    margin,
    marginTop,
    marginBottom,
    marginHorizontal,
    marginVertical,
    marginStart,
    marginEnd,
    flex,
    alignSelf,
    width,
    minWidth,
    maxWidth,
    ...inner
  } = flat;
  return (
    <View
      style={{
        margin,
        marginTop,
        marginBottom,
        marginHorizontal,
        marginVertical,
        marginStart,
        marginEnd,
        flex,
        alignSelf,
        width,
        minWidth,
        maxWidth,
      }}
    >
      {shadow > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: o.y,
            bottom: -o.y,
            left: o.x,
            right: -o.x,
            backgroundColor: c.ink,
            borderRadius: r,
          }}
        />
      )}
      <View
        style={[
          {
            backgroundColor: bg ?? c.card,
            borderRadius: r,
            borderWidth: BORDER,
            borderColor: c.ink,
          },
          flex != null && { flex: 1 },
          inner,
          pressed &&
            shadow > 0 && {
              transform: [{ translateX: o.x }, { translateY: o.y }],
            },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function Card({ style, children, tone }: ViewProps & { tone?: string }) {
  return (
    <BrutalBox bg={tone} style={[{ padding: 16 }, style]}>
      {children}
    </BrutalBox>
  );
}

type BtnVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "prayer"
  | "danger"
  | "success";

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
}: Omit<PressableProps, "style" | "children"> & {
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
    secondary: c.secondary,
    outline: c.card,
    ghost: "transparent",
    prayer: c.prayer,
    danger: c.danger,
    success: c.success,
  };
  const fg: Record<BtnVariant, string> = {
    primary: c.night,
    secondary: c.night,
    outline: c.text,
    ghost: c.text,
    prayer: "#fff",
    danger: c.night,
    success: c.night,
  };
  const flat = variant === "ghost";
  const h = size === "lg" ? 54 : size === "sm" ? 36 : 46;
  return (
    <Pressable
      {...props}
      disabled={disabled || loading}
      onPress={(e) => {
        void Haptics.selectionAsync();
        onPress?.(e);
      }}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      {({ pressed }) => (
        <BrutalBox
          bg={bg[variant]}
          shadow={flat ? 0 : size === "sm" ? 2 : 3}
          r={radius.md}
          pressed={pressed}
          style={[
            {
              height: h,
              paddingHorizontal: size === "sm" ? 12 : 18,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            },
            flat && { borderWidth: 0 },
            style,
          ]}
        >
          {loading ? <ActivityIndicator color={fg[variant]} /> : icon}
          {title ? (
            <Txt
              weight="bold"
              size={size === "lg" ? 17 : size === "sm" ? 13 : 15}
              color={fg[variant]}
            >
              {title}
            </Txt>
          ) : null}
        </BrutalBox>
      )}
    </Pressable>
  );
}

export function SectionTitle({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
      }}
    >
      <Txt weight="display" size={22}>
        {children}
      </Txt>
      {right}
    </View>
  );
}

/** Small ink-outlined tag (e.g. "2/6", "الصلاة القادمة"). */
export function Tag({
  children,
  bg,
  color,
}: {
  children: React.ReactNode;
  bg?: string;
  color?: string;
}) {
  const c = useColors();
  return (
    <View
      style={{
        borderWidth: 2,
        borderColor: c.ink,
        backgroundColor: bg ?? c.secondary,
        borderRadius: radius.sm,
        paddingHorizontal: 8,
        paddingVertical: 1,
        alignSelf: "flex-start",
      }}
    >
      <Txt weight="bold" size={12} color={color ?? c.night}>
        {children}
      </Txt>
    </View>
  );
}

export function ProgressBar({
  value,
  color,
  style,
}: {
  value: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  return (
    <View
      style={[
        {
          height: 12,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: c.ink,
          backgroundColor: c.card,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${Math.round(Math.min(1, Math.max(0, value || 0)) * 100)}%`,
          height: "100%",
          backgroundColor: color ?? c.primary,
        }}
      />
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
    <BrutalBox
      shadow={2}
      r={radius.md}
      style={{ flexDirection: "row", padding: 3, gap: 3 }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(o.value);
            }}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 5,
              alignItems: "center",
              backgroundColor: active ? c.ink : "transparent",
            }}
          >
            <Txt
              weight="bold"
              size={13}
              color={active ? c.background : c.muted}
            >
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </BrutalBox>
  );
}

export function Center({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          gap: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return (
    <Center style={{ backgroundColor: c.background }}>
      <ActivityIndicator color={c.primary} size="large" />
    </Center>
  );
}

export const mono: TextStyle = {
  fontVariant: ["tabular-nums"],
  writingDirection: "ltr",
};

/** Big display title row; with `back`, shows a brutal back button (stack screens). */
export function PageHeader({ title, back, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const c = useColors();
  const Back = I18nManager.isRTL ? ChevronRight : ChevronLeft;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {back && (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} hitSlop={8}>
          {({ pressed }) => (
            <BrutalBox shadow={2} r={radius.md} pressed={pressed} style={{ width: 42, height: 42, alignItems: "center", justifyContent: "center" }}>
              <Back size={24} color={c.text} />
            </BrutalBox>
          )}
        </Pressable>
      )}
      <Txt weight="display" size={34} style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </Txt>
      {right}
    </View>
  );
}

/** Bottom sheet modal with brutal frame. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }} onPress={onClose}>
          <Pressable
            style={{
              backgroundColor: c.card,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              borderWidth: BORDER,
              borderColor: c.ink,
              maxHeight: "90%",
            }}
          >
            <View style={{ alignSelf: "center", width: 48, height: 5, borderRadius: 3, backgroundColor: c.ink, opacity: 0.25, marginTop: 10 }} />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 14 }}>
              <Txt weight="display" size={26}>
                {title}
              </Txt>
              {children}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Field({ label, style, ...props }: TextInputProps & { label?: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Txt weight="bold" size={13}>
          {label}
        </Txt>
      ) : null}
      <TextInput
        placeholderTextColor={c.muted}
        {...props}
        style={[
          {
            minHeight: 48,
            borderRadius: radius.md,
            borderWidth: BORDER,
            borderColor: c.ink,
            backgroundColor: c.card,
            paddingHorizontal: 12,
            color: c.text,
            fontFamily: font.medium,
            fontSize: 16,
            textAlign: I18nManager.isRTL ? "right" : "left",
          },
          props.multiline && { minHeight: 90, paddingTop: 10, textAlignVertical: "top" },
          style,
        ]}
      />
    </View>
  );
}

/** Wrap-around row of selectable chips. */
export function Chips<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T | null;
  onChange: (v: T) => void;
  options: { value: T; label: string; color?: string }[];
  label?: string;
}) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Txt weight="bold" size={13}>
          {label}
        </Txt>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => {
                void Haptics.selectionAsync();
                onChange(o.value);
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: radius.md,
                borderWidth: 2,
                borderColor: on ? c.ink : c.ink + "40",
                backgroundColor: on ? c.secondary : c.card,
              }}
            >
              {o.color ? <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: c.ink, backgroundColor: o.color }} /> : null}
              <Txt weight="bold" size={13} color={on ? c.night : c.text}>
                {o.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Tappable row inside a Card (icon · title · hint · chevron). */
export function ListRow({
  icon,
  title,
  hint,
  onPress,
  right,
  first,
}: {
  icon?: React.ReactNode;
  title: string;
  hint?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  first?: boolean;
}) {
  const c = useColors();
  const Chevron = I18nManager.isRTL ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderTopWidth: first ? 0 : 1.5,
        borderTopColor: c.ink + "22",
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {icon}
      <View style={{ flex: 1 }}>
        <Txt weight="bold">{title}</Txt>
        {hint ? (
          <Txt size={12} muted>
            {hint}
          </Txt>
        ) : null}
      </View>
      {right ?? (onPress ? <Chevron size={18} color={c.muted} /> : null)}
    </Pressable>
  );
}

/** Square icon badge used in lists (ink outline, flat color). */
export function IconBadge({ children, bg }: { children: React.ReactNode; bg: string }) {
  const c = useColors();
  return (
    <View style={{ width: 40, height: 40, borderRadius: radius.md, borderWidth: 2, borderColor: c.ink, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      {children}
    </View>
  );
}
