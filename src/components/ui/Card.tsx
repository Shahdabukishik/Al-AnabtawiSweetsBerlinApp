import type { PropsWithChildren } from "react";
import { View, type ViewProps } from "react-native";
import { colors, radius, shadows, spacing } from "@/theme";

export function Card({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  return <View {...props} style={[{ backgroundColor: colors.light.surface, borderRadius: radius.lg, padding: spacing[4], ...shadows.sm }, style]}>{children}</View>;
}
