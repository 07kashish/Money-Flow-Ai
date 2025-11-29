import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

const supabaseUrl =
  Constants?.expoConfig?.extra?.SUPABASE_URL ||
  (Constants as any)?.manifest2?.extra?.expoClient?.extra?.SUPABASE_URL ||
  (Constants as any)?.manifest?.extra?.SUPABASE_URL;

const supabaseAnonKey =
  Constants?.expoConfig?.extra?.SUPABASE_ANON_KEY ||
  (Constants as any)?.manifest2?.extra?.expoClient?.extra?.SUPABASE_ANON_KEY ||
  (Constants as any)?.manifest?.extra?.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase env vars missing. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY.");
}

export const supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
