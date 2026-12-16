import { Pressable, type PressableProps, type ViewStyle } from "react-native";
import { AppText } from "./AppText";
import { radius, spacing, useThemeColors } from "@/theme";

type ButtonProps = Omit<PressableProps, "children"> & {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ label, variant = "primary", disabled, style, ...props }: ButtonProps) {
  const themeColors = useThemeColors();
  const buttonStyle: ViewStyle = {
    minHeight: 48,
    paddingHorizontal: spacing[4],
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: variant === "primary" ? themeColors.primary : "transparent",
    borderWidth: variant === "secondary" ? 1 : 0,
    borderColor: themeColors.border,
    opacity: disabled ? 0.5 : 1,
  };
  return (
    <Pressable
      {...props}
      disabled={disabled}
      style={(state) => [buttonStyle, typeof style === "function" ? style(state) : style, state.pressed && !disabled ? { opacity: 0.85 } : null]}
    >
      <AppText tone={variant === "primary" ? "onPrimary" : "primary"}>{label}</AppText>
    </Pressable>
  );
}
