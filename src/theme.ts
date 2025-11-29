export const colors = {
  // Premium Dark Theme Palette
  background: "#0F172A", // Slate 900
  card: "#1E293B",       // Slate 800
  primary: "#6366F1",    // Indigo 500
  primaryDark: "#4338CA", // Indigo 700
  secondary: "#10B981",  // Emerald 500
  accent: "#F43F5E",     // Rose 500
  text: "#F8FAFC",       // Slate 50
  muted: "#94A3B8",      // Slate 400
  border: "#334155",     // Slate 700
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  surface: "#334155",    // Slate 700 for inputs/surfaces
  danger: "#EF4444",

  // Gradients (simulated with arrays for LinearGradient if needed)
  gradientPrimary: ["#6366F1", "#8B5CF6"],
  gradientSuccess: ["#10B981", "#34D399"],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: "700", color: colors.text },
  h2: { fontSize: 24, fontWeight: "600", color: colors.text },
  h3: { fontSize: 20, fontWeight: "600", color: colors.text },
  body: { fontSize: 16, color: colors.text },
  caption: { fontSize: 14, color: colors.muted },
};
