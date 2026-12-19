import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import { env } from "@/config/env";
import { secureStorage } from "@/services/storage/secure-storage";

const supabaseStorageAdapter = {
  getItem: (key: string) => secureStorage.get(key),
  setItem: (key: string, value: string) => secureStorage.set(key, value),
  removeItem: (key: string) => secureStorage.remove(key),
};

export const supabase: SupabaseClient | null = env.isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        storage: supabaseStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === "web",
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.",
    );
  }
  return supabase;
}
