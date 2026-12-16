import { useState } from "react";
import { TextInput, type TextInputProps, View } from "react-native";
import { AppText } from "./AppText";
import { colors, radius, spacing } from "@/theme";

type InputProps = TextInputProps & { label?: string; error?: string };

export function Input({ label, error, onFocus, onBlur, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: spacing[2] }}>
      {label ? <AppText variant="sm">{label}</AppText> : null}
      <TextInput
        {...props}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        style={[{ minHeight: 48, paddingHorizontal: spacing[4], borderWidth: 1, borderColor: error ? colors.light.danger : focused ? colors.light.primary : colors.light.border, borderRadius: radius.md, color: colors.light.text }, style]}
      />
      {error ? <AppText variant="sm" tone="danger" accessibilityRole="alert">{error}</AppText> : null}
    </View>
  );
}
