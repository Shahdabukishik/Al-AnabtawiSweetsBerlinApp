const apiUrl = process.env.EXPO_PUBLIC_API_URL;
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const env = {
  apiUrl: apiUrl && apiUrl.length > 0 ? apiUrl : "https://api.example.com",
  supabaseUrl: supabaseUrl?.trim() ?? "",
  supabasePublishableKey: supabasePublishableKey?.trim() ?? "",
  isSupabaseConfigured: Boolean(supabaseUrl?.trim() && supabasePublishableKey?.trim()),
};
