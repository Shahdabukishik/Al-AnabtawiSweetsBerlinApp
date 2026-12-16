import { View } from "react-native";
import { AppText } from "./AppText";
import { spacing } from "@/theme";

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return <View style={{ alignItems: "center", gap: spacing[2], padding: spacing[6] }}><AppText variant="lg">{title}</AppText>{description ? <AppText tone="muted">{description}</AppText> : null}</View>;
}
