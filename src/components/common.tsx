import React from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle, TextInputProps } from "react-native";
import { colors, radius, spacing } from "../theme";

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Card = ({ children, style }: CardProps) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

type BadgeTone = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export const Badge = ({ label, tone = "default" }: BadgeProps) => {
  const toneStyles: Record<BadgeTone, { bg: string; text: string }> = {
    default: { bg: "#1f2937", text: colors.text },
    success: { bg: "#065f46", text: "#a7f3d0" },
    warning: { bg: "#7c2d12", text: "#fbbf24" },
    danger: { bg: "#7f1d1d", text: "#fecdd3" },
    info: { bg: "#0f172a", text: colors.accent },
  };
  const toneStyle = toneStyles[tone];
  return (
    <View style={[styles.badge, { backgroundColor: toneStyle.bg, borderColor: toneStyle.text }]}>
      <Text style={{ color: toneStyle.text, fontSize: 12, fontWeight: "600" }}>{label}</Text>
    </View>
  );
};

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "outline" | "ghost";
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

export const Button = ({
  label,
  onPress,
  variant = "primary",
  icon,
  disabled,
  loading,
  size = "md",
}: ButtonProps) => {
  const baseStyle = [
    styles.button,
    variant === "outline" && styles.buttonOutline,
    variant === "ghost" && styles.buttonGhost,
    size === "sm" && styles.buttonSm,
  ];
  return (
    <Pressable
      style={({ pressed }) => [
        baseStyle,
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.5 },
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading && <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />}
      {!loading && icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
      <Text
        style={[
          styles.buttonLabel,
          variant === "outline" && { color: colors.text },
          variant === "ghost" && { color: colors.text },
          size === "sm" && styles.buttonLabelSm,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = ({ label, error, style, ...props }: InputProps) => (
  <View style={{ gap: 4 }}>
    {label && <Text style={{ color: colors.text, fontWeight: "600", fontSize: 14 }}>{label}</Text>}
    <TextInput
      style={[
        {
          backgroundColor: colors.surface,
          color: colors.text,
          padding: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? colors.error : colors.border,
        },
        style,
      ]}
      placeholderTextColor={colors.muted}
      {...props}
    />
    {error && <Text style={{ color: colors.error, fontSize: 12 }}>{error}</Text>}
  </View>
);

export const SectionHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <View style={{ marginBottom: spacing.sm }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    // Add shadow for "proper" box look
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md, // Increased padding for better touch target
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonSm: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  buttonOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonGhost: {
    backgroundColor: "transparent",
  },
  buttonLabel: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16, // Slightly larger text
  },
  buttonLabelSm: {
    fontSize: 12,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
});
