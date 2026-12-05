import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Check, Minus, Plus, X } from "lucide-react-native";
import { Button, Txt } from "./ui";
import { useColors, font } from "~/lib/theme";
import { useI18n } from "~/lib/i18n";

type Kind = "CHECK" | "TEXT" | "NUMBER";

export function PlanCell({
  kind,
  value,
  target,
  unit,
  label,
  disabled,
  onChange,
}: {
  kind: Kind;
  value: string | null;
  target?: number | null;
  unit?: string | null;
  label: string;
  disabled?: boolean;
  onChange: (v: string | null) => void;
}) {
  const c = useColors();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  if (kind === "CHECK") {
    const on = value === "1";
    return (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on, disabled }}
        accessibilityLabel={label}
        disabled={disabled}
        hitSlop={6}
        onPress={() => {
          void Haptics.impactAsync(
            on
              ? Haptics.ImpactFeedbackStyle.Light
              : Haptics.ImpactFeedbackStyle.Medium
          );
          onChange(on ? null : "1");
        }}
        style={{
          width: 44,
          height: 44,
          borderRadius: 8,
          borderWidth: 2.5,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.3 : 1,
          borderColor: c.ink,
          backgroundColor: on ? c.success : value === "0" ? c.danger : c.card,
        }}
      >
        {on && <Check size={24} color={c.night} strokeWidth={3} />}
        {value === "0" && <X size={24} color={c.night} strokeWidth={3} />}
      </Pressable>
    );
  }

  const n = Number(value ?? 0);
  const done = kind === "NUMBER" ? (target ? n >= target : n > 0) : !!value;

  return (
    <>
      <Pressable
        disabled={disabled}
        accessibilityLabel={label}
        onPress={() => {
          setDraft(value ?? "");
          setOpen(true);
        }}
        style={{
          minWidth: kind === "TEXT" ? 120 : 60,
          maxWidth: 160,
          height: 44,
          paddingHorizontal: 12,
          borderRadius: 8,
          borderWidth: 2.5,
          borderStyle: value ? "solid" : "dashed",
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.3 : 1,
          borderColor: c.ink,
          backgroundColor: done
            ? c.success
            : value
            ? c.secondary
            : c.card,
        }}
      >
        <Txt
          weight="semibold"
          size={14}
          numberOfLines={1}
          color={done || value ? c.night : c.muted}
        >
          {value ?? "+"}
        </Txt>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <Pressable
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.45)",
              justifyContent: "flex-end",
            }}
            onPress={() => setOpen(false)}
          >
            <Pressable
              style={{
                backgroundColor: c.card,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                borderWidth: 2.5,
                borderColor: c.ink,
                padding: 22,
                paddingBottom: 36,
                gap: 16,
              }}
            >
              <Txt weight="bold" size={18}>
                {label}
              </Txt>
              {kind === "NUMBER" ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <Button
                    title=""
                    icon={<Minus color={c.text} size={20} />}
                    variant="outline"
                    onPress={() =>
                      setDraft(String(Math.max(0, Number(draft || 0) - 1)))
                    }
                    style={{ width: 54 }}
                  />
                  <TextInput
                    value={draft}
                    onChangeText={setDraft}
                    keyboardType="decimal-pad"
                    autoFocus
                    style={{
                      flex: 1,
                      height: 54,
                      borderRadius: 8,
                      borderWidth: 2.5,
                      borderColor: c.ink,
                      color: c.text,
                      fontFamily: font.bold,
                      fontSize: 24,
                      textAlign: "center",
                    }}
                  />
                  <Button
                    title=""
                    icon={<Plus color={c.text} size={20} />}
                    variant="outline"
                    onPress={() => setDraft(String(Number(draft || 0) + 1))}
                    style={{ width: 54 }}
                  />
                </View>
              ) : (
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  autoFocus
                  multiline
                  maxLength={500}
                  placeholder={t("planner.notePlaceholder")}
                  placeholderTextColor={c.muted}
                  style={{
                    minHeight: 96,
                    borderRadius: 8,
                    borderWidth: 2.5,
                    borderColor: c.ink,
                    color: c.text,
                    fontFamily: font.regular,
                    fontSize: 16,
                    padding: 12,
                    textAlignVertical: "top",
                    textAlign: "auto",
                  }}
                />
              )}
              {kind === "NUMBER" && target ? (
                <Txt muted size={13}>
                  {t("planner.goal", { target, unit: unit ?? "" })}
                </Txt>
              ) : null}
              <View style={{ flexDirection: "row", gap: 10 }}>
                {value ? (
                  <Button
                    title={t("planner.clear")}
                    variant="ghost"
                    onPress={() => {
                      onChange(null);
                      setOpen(false);
                    }}
                  />
                ) : null}
                {kind === "NUMBER" && target ? (
                  <Button
                    title={String(target)}
                    variant="secondary"
                    onPress={() => {
                      onChange(String(target));
                      setOpen(false);
                    }}
                  />
                ) : null}
                <Button
                  title={t("planner.save")}
                  style={{ flex: 1 }}
                  onPress={() => {
                    const v = draft.trim();
                    onChange(
                      v === "" || (kind === "NUMBER" && Number(v) === 0)
                        ? null
                        : kind === "NUMBER"
                        ? String(Number(v))
                        : v
                    );
                    setOpen(false);
                  }}
                />
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
