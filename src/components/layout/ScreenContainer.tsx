import type { PropsWithChildren } from "react";
import { ScrollView, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { spacing, useThemeColors } from "@/theme";

type ScreenContainerProps = PropsWithChildren<ViewProps> & { scroll?: boolean };

export function ScreenContainer({ children, scroll = false, style, ...props }: ScreenContainerProps) {
  const themeColors = useThemeColors();
  const content = <View {...props} style={[{ flex: 1, padding: spacing[4], backgroundColor: themeColors.background }, style]}>{children}</View>;
  return <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>{scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{content}</ScrollView> : content}</SafeAreaView>;
}
