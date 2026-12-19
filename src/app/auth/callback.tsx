import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useAppStore } from "@/features/store/use-app-store";

export default function AuthCallbackScreen() {
  const url = Linking.useURL();
  const completeGoogleAuthFromUrl = useAppStore((s) => s.completeGoogleAuthFromUrl);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) router.replace("/(tabs)");
    }, 3000);

    const run = async () => {
      try {
        const targetUrl = url ?? (await Linking.getInitialURL());
        if (targetUrl) {
          await completeGoogleAuthFromUrl(targetUrl);
        }
      } catch {
        // Error is stored in apiError; always leave the callback screen
      } finally {
        if (active) {
          clearTimeout(timer);
          router.replace("/(tabs)");
        }
      }
    };

    void run();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [url, completeGoogleAuthFromUrl]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#B88A3E" />
      <Text style={styles.text}>Signing you in...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3ECE0",
    gap: 12,
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
    color: "#3B2314",
  },
});
