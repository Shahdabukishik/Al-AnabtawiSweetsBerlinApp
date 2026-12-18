import { useState } from "react";
import { ActivityIndicator, Pressable, StyleProp, TextStyle, ViewStyle } from "react-native";

type ActionButtonProps = {
  onPress: () => void;
  delayMs?: number;
  disabled?: boolean;
  spinnerColor?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

export function ActionButton({
  onPress,
  delayMs = 300,
  disabled = false,
  spinnerColor = "#FFFFFF",
  style,
  children,
}: ActionButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePress = () => {
    if (disabled || loading) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onPress();
    }, delayMs);
  };

  return (
    <Pressable onPress={handlePress} disabled={disabled || loading} style={style}>
      {loading ? <ActivityIndicator size="small" color={spinnerColor} /> : children}
    </Pressable>
  );
}

export type { TextStyle };
