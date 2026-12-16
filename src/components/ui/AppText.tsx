import type { PropsWithChildren } from "react";
import { Text, type TextProps } from "react-native";
import { typography, useThemeColors, type ColorToken } from "@/theme";

type AppTextProps = PropsWithChildren<TextProps> & {
  variant?: keyof typeof typography.fontSize;
  tone?: ColorToken;
};

export function AppText({ variant = "md", tone = "text", style, children, ...props }: AppTextProps) {
  const themeColors = useThemeColors();
  return (
    <Text
      {...props}
      style={[{ color: themeColors[tone], fontSize: typography.fontSize[variant] }, style]}
    >
      {children}
    </Text>
  );
}
