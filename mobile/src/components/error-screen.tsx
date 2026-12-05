import { Pressable, ScrollView, Text, View } from "react-native";
import type { ErrorBoundaryProps } from "expo-router";

/**
 * Shown instead of crashing when a screen throws. Deliberately uses no app
 * providers (it can render above them) — plain RN + fixed colors, bilingual.
 */
export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#fdf3d8",
        padding: 24,
        paddingTop: 80,
        gap: 16,
      }}
    >
      <Text
        style={{
          fontSize: 28,
          fontWeight: "900",
          color: "#0b0b0b",
          textAlign: "center",
        }}
      >
        حدث خطأ غير متوقع
      </Text>
      <Text style={{ fontSize: 16, color: "#5d5546", textAlign: "center" }}>
        Something went wrong
      </Text>
      <ScrollView
        style={{
          maxHeight: 220,
          borderWidth: 2,
          borderColor: "#0b0b0b",
          backgroundColor: "#fff",
          padding: 12,
        }}
      >
        <Text
          selectable
          style={{ fontFamily: "monospace", fontSize: 12, color: "#0b0b0b" }}
        >
          {error?.message ?? String(error)}
        </Text>
      </ScrollView>
      <Pressable
        onPress={retry}
        style={{
          backgroundColor: "#ff5c39",
          borderWidth: 2.5,
          borderColor: "#0b0b0b",
          paddingVertical: 14,
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 17, fontWeight: "900", color: "#0b0b0b" }}>
          إعادة المحاولة · Retry
        </Text>
      </Pressable>
    </View>
  );
}
