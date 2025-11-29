import React from "react";
import { View, Text } from "react-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card, SectionHeader } from "./common";
import { colors, radius, spacing } from "../theme";

interface Props {
  analytics: AnalyticsSnapshot;
}

export const SpendingBreakdown = ({ analytics }: Props) => (
  <Card>
    <SectionHeader title="Spending Mix" subtitle="Top categories this month with trends" />
    {analytics.spendingBreakdown.length === 0 ? (
      <Text style={{ color: colors.muted }}>Add expenses to unlock trend analysis.</Text>
    ) : (
      <View style={{ gap: spacing.sm }}>
        {analytics.spendingBreakdown.map((item) => (
          <View key={item.category}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: colors.text, fontWeight: "600" }}>{item.category}</Text>
              <Text style={{ color: colors.muted }}>{item.percentage}%</Text>
            </View>
            <View
              style={{
                height: 8,
                backgroundColor: colors.surface,
                borderRadius: radius.sm,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${Math.min(item.percentage, 100)}%`,
                  backgroundColor: colors.primary,
                  height: "100%",
                }}
              />
            </View>
            <Text style={{ color: colors.accent, fontSize: 12, marginTop: 4 }}>
              Trend: {item.trend === "up" ? "Rising" : item.trend === "down" ? "Cooling" : "Steady"}
            </Text>
          </View>
        ))}
      </View>
    )}
  </Card>
);
