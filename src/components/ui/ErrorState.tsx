import { View } from "react-native";
import { AppText } from "./AppText";
import { spacing } from "@/theme";

export function ErrorState({ title = "Something went wrong", description }: { title?: string; description?: string }) {
  return <View accessibilityRole="alert" style={{ gap: spacing[2], padding: spacing[4] }}><AppText tone="danger">{title}</AppText>{description ? <AppText tone="muted">{description}</AppText> : null}</View>;
}
