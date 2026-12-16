import { ActivityIndicator, View } from "react-native";
import { spacing, useThemeColors } from "@/theme";

export function LoadingIndicator({ label = "Loading" }: { label?: string }) {
  const themeColors = useThemeColors();
  return <View accessibilityRole="progressbar" accessibilityLabel={label} style={{ padding: spacing[4] }}><ActivityIndicator color={themeColors.primary} /></View>;
}
