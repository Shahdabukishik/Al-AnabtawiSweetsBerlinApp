import type { ViewStyle } from "react-native";

export const shadows = {
  sm: { shadowColor: "#2B211B", shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  md: { shadowColor: "#2B211B", shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
} satisfies Record<string, ViewStyle>;
