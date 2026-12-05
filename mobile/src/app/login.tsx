import { useState } from "react";
import { Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { Button, Txt } from "~/components/ui";
import { authClient } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";
import { useColors } from "~/lib/theme";

function GoogleG() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <Path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.85A11 11 0 0 0 12 23z"
      />
      <Path
        fill="#FBBC05"
        d="M5.84 14.09A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.43.35-2.09V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.85z"
      />
      <Path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85C6.71 7.3 9.14 5.38 12 5.38z"
      />
    </Svg>
  );
}

export default function Login() {
  const { t, dict } = useI18n();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signIn() {
    setBusy(true);
    setError(false);
    try {
      const { error: err } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
      if (err) throw err;
      // Session lands in SecureStore; the root Stack.Protected guard switches to the tabs.
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#ff5c39" }}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 40,
          paddingHorizontal: 28,
          justifyContent: "center",
          gap: 18,
        }}
      >
        <Image
          source={require("../../assets/images/icon.png")}
          style={{ width: 76, height: 76, borderRadius: 14, borderWidth: 3, borderColor: "#0b0b0b" }}
        />
        <Txt weight="display" size={40} color="#0b0b0b">
          {t("login.title")}
        </Txt>
        <Txt
          size={16}
          weight="semibold" color="#0b0b0b"
          style={{ lineHeight: 26 }}
        >
          {t("login.subtitle")}
        </Txt>
        <View style={{ gap: 12, marginTop: 8 }}>
          {dict.login.features.map((f) => (
            <View
              key={f}
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  backgroundColor: "#2fd48a",
                  borderWidth: 2,
                  borderColor: "#0b0b0b",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check size={16} color="#0b0b0b" strokeWidth={3} />
              </View>
              <Txt size={15} weight="bold" color="#0b0b0b" style={{ flex: 1 }}>
                {f}
              </Txt>
            </View>
          ))}
        </View>
      </View>
      <View
        style={{
          backgroundColor: c.background,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderTopWidth: 3,
          borderColor: "#0b0b0b",
          padding: 24,
          paddingBottom: insets.bottom + 24,
          gap: 14,
        }}
      >
        <Button
          title={busy ? t("login.loading") : t("login.google")}
          variant="outline"
          size="lg"
          icon={<GoogleG />}
          loading={busy}
          onPress={signIn}
        />
        {error && (
          <Txt size={13} color={c.danger} style={{ textAlign: "center" }}>
            {t("login.failed")}
          </Txt>
        )}
        <Txt size={12} muted style={{ textAlign: "center" }}>
          {t("login.notice")}
        </Txt>
      </View>
    </View>
  );
}
