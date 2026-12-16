import type { PropsWithChildren } from "react";
import { View, type ViewProps } from "react-native";
import { radius, shadows, spacing, useThemeColors } from "@/theme";

export function Card({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  const themeColors = useThemeColors();
  return <View {...props} style={[{ backgroundColor: themeColors.surface, borderRadius: radius.lg, padding: spacing[4], ...shadows.sm }, style]}>{children}</View>;
}
