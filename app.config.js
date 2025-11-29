export default {
  expo: {
    name: "money-fluent-ai-rn",
    slug: "money-fluent-ai-rn",
    version: "1.0.0",
    orientation: "portrait",
    assetBundlePatterns: ["**/*"],
    extra: {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
      SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || "",
      SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_KEY || "",
      BACKEND_URL: process.env.EXPO_PUBLIC_BACKEND_URL || "",
    },
    android: {
      permissions: ["READ_SMS", "RECEIVE_SMS"],
      usesCleartextTraffic: true,
    },
  },
};
