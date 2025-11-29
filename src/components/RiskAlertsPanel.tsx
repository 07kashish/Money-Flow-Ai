import React from "react";
import { View, Text } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card, SectionHeader, Badge } from "./common";
import { colors, spacing, radius } from "../theme";

interface Props {
  analytics: AnalyticsSnapshot;
}

export const RiskAlertsPanel = ({ analytics }: Props) => (
  <Card>
    <SectionHeader title="Risk Radar" subtitle="Cashflow gaps, volatile patterns, or data quality issues." />
    {analytics.riskAlerts.length === 0 ? (
      <Text style={{ color: colors.success }}>No critical risks detected.</Text>
    ) : (
      <View style={{ gap: spacing.sm }}>
        {analytics.riskAlerts.map((alert) => (
          <View
            key={alert.id}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.md,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <ShieldCheck color={colors.primary} size={18} />
              <Text style={{ color: colors.text, fontWeight: "700" }}>{alert.title}</Text>
              <Badge
                label={alert.severity.toUpperCase()}
                tone={alert.severity === "high" ? "danger" : alert.severity === "medium" ? "warning" : "info"}
              />
            </View>
            <Text style={{ color: colors.muted, marginTop: 4 }}>{alert.description}</Text>
            {alert.metric ? <Text style={{ color: colors.accent, fontSize: 12, marginTop: 4 }}>Signal: {alert.metric}</Text> : null}
            <Text style={{ color: colors.text, fontSize: 12, marginTop: 4 }}>Next: {alert.recommendedAction}</Text>
          </View>
        ))}
      </View>
    )}
  </Card>
);
