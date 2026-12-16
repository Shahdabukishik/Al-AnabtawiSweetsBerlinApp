import type { PropsWithChildren } from "react";
import { Text, type TextProps } from "react-native";
import { colors, typography, type ColorToken } from "@/theme";

type AppTextProps = PropsWithChildren<TextProps> & {
  variant?: keyof typeof typography.fontSize;
  tone?: ColorToken;
};

export function AppText({ variant = "md", tone = "text", style, children, ...props }: AppTextProps) {
  return (
    <Text
      {...props}
      style={[{ color: colors.light[tone], fontSize: typography.fontSize[variant] }, style]}
    >
      {children}
    </Text>
  );
}
