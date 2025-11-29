import React from "react";
import { View, Text } from "react-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card, SectionHeader, Badge } from "./common";
import { colors, radius, spacing } from "../theme";
import { formatCurrency } from "../lib/financialAnalytics";

interface Props {
  analytics: AnalyticsSnapshot;
}

export const ProjectionsPanel = ({ analytics }: Props) => (
  <Card>
    <SectionHeader title="3-Month Outlook" subtitle="Forecasts blending recent trends" />
    <View style={{ gap: spacing.sm }}>
      {analytics.projections.map((projection) => {
        const positive = projection.net >= 0;
        return (
          <View
            key={projection.month}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.md,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: colors.border,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text style={{ color: colors.text, fontWeight: "700" }}>{projection.month}</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                Income {formatCurrency(projection.income)} | Spend {formatCurrency(projection.expenses)}
              </Text>
            </View>
            <Badge label={formatCurrency(projection.net)} tone={positive ? "success" : "danger"} />
          </View>
        );
      })}
    </View>
  </Card>
);
