import { useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { House, LayoutGrid, ListChecks, MoonStar, Timer, type LucideIcon } from "lucide-react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useI18n, type TKey } from "~/lib/i18n";
import { BORDER, font, shadowOffset, useColors } from "~/lib/theme";

const ICONS: Record<string, { icon: LucideIcon; label: TKey }> = {
  index: { icon: House, label: "tabs.today" },
  planner: { icon: ListChecks, label: "tabs.planner" },
  prayer: { icon: MoonStar, label: "tabs.prayer" },
  focus: { icon: Timer, label: "tabs.focus" },
  more: { icon: LayoutGrid, label: "tabs.more" },
};

function DockItem({
  active,
  icon: Icon,
  label,
  onPress,
}: {
  active: boolean;
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const c = useColors();
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);
  const bubble = useSharedValue(0);
  const [holding, setHolding] = useState(false);

  const itemStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: lift.value }],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: bubble.value,
    transform: [{ translateY: (1 - bubble.value) * 8 }, { scale: 0.85 + bubble.value * 0.15 }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPressIn={() => {
        scale.value = withSpring(0.88, { damping: 14, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 10, stiffness: 300 });
        lift.value = withSpring(0);
        bubble.value = withTiming(0, { duration: 140 });
        setHolding(false);
      }}
      // Holding a tab: it pops up, grows, and shows its name in a bubble.
      onLongPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setHolding(true);
        scale.value = withSpring(1.22, { damping: 9, stiffness: 260 });
        lift.value = withSpring(-10, { damping: 10 });
        bubble.value = withTiming(1, { duration: 160 });
      }}
      delayLongPress={280}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={{ flex: 1, alignItems: "center", justifyContent: "center", height: 58 }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: -42,
            backgroundColor: c.ink,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 3,
          },
          bubbleStyle,
        ]}
      >
        <Animated.Text style={{ color: c.background, fontFamily: font.semibold, fontSize: 13 }}>{label}</Animated.Text>
      </Animated.View>
      <Animated.View
        style={[
          {
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 44,
            borderRadius: 12,
            borderWidth: active || holding ? 2.5 : 0,
            borderColor: c.ink,
            backgroundColor: active ? c.secondary : holding ? c.card : "transparent",
          },
          itemStyle,
        ]}
      >
        <Icon size={23} strokeWidth={active ? 2.6 : 2.2} color={active ? c.night : c.muted} />
      </Animated.View>
    </Pressable>
  );
}

/** Floating neo-brutalist dock: ink-outlined pill with a hard shadow, hovering above the content. */
export function Dock({ state, descriptors: _d, navigateToTab, insets }: BottomTabBarProps) {
  const c = useColors();
  const { t } = useI18n();
  const o = shadowOffset(4);
  const routes = state.routes.filter((r) => ICONS[r.name]);

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: Math.max(insets.bottom, 10) + 6, alignItems: "center" }}>
      <View style={{ width: "92%", maxWidth: 460 }}>
        <View
          pointerEvents="none"
          style={{ position: "absolute", top: o.y, bottom: -o.y, left: o.x, right: -o.x, backgroundColor: c.ink, borderRadius: 22 }}
        />
        <View
          style={{
            flexDirection: "row",
            backgroundColor: c.card,
            borderRadius: 22,
            borderWidth: BORDER,
            borderColor: c.ink,
            paddingHorizontal: 6,
            paddingVertical: 4,
          }}
        >
          {routes.map((route) => {
            const meta = ICONS[route.name];
            const active = state.routes[state.index]?.key === route.key;
            return (
              <DockItem
                key={route.key}
                active={active}
                icon={meta.icon}
                label={t(meta.label)}
                onPress={() => !active && navigateToTab(route.key)}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}
