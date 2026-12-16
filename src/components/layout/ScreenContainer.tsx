import type { PropsWithChildren } from "react";
import { ScrollView, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "@/theme";

type ScreenContainerProps = PropsWithChildren<ViewProps> & { scroll?: boolean };

export function ScreenContainer({ children, scroll = false, style, ...props }: ScreenContainerProps) {
  const content = <View {...props} style={[{ flex: 1, padding: spacing[4], backgroundColor: colors.light.background }, style]}>{children}</View>;
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.light.background }}>{scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{content}</ScrollView> : content}</SafeAreaView>;
}
