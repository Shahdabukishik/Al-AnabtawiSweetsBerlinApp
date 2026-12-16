import { ActivityIndicator, View } from "react-native";
import { colors, spacing } from "@/theme";

export function LoadingIndicator({ label = "Loading" }: { label?: string }) {
  return <View accessibilityRole="progressbar" accessibilityLabel={label} style={{ padding: spacing[4] }}><ActivityIndicator color={colors.light.primary} /></View>;
}
