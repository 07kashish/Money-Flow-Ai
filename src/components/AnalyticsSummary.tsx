import React from "react";
import { View, Text } from "react-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card } from "./common";
import { colors, spacing } from "../theme";
import { formatCurrency } from "../lib/financialAnalytics";

interface Props {
  analytics: AnalyticsSnapshot;
}

export const AnalyticsSummary = ({ analytics }: Props) => {
  const cards = [
    {
      id: "balance",
      label: "Available Balance",
      value: formatCurrency(analytics.totals.balance),
      helper: analytics.totals.balance >= 0 ? "Healthy" : "Needs attention",
    },
    {
      id: "income",
      label: "Last 30d Income",
      value: formatCurrency(analytics.totals.trailingIncome),
      helper: `${analytics.totals.irregularIncomeShare}% irregular`,
    },
    {
      id: "expenses",
      label: "Last 30d Spend",
      value: formatCurrency(analytics.totals.trailingExpenses),
      helper:
        analytics.totals.trailingIncome > 0
          ? `${Math.round((analytics.totals.trailingExpenses / analytics.totals.trailingIncome) * 100)}% of income`
          : "Track spend",
    },
    {
      id: "volatility",
      label: "Income Volatility",
      value: `${Math.round(analytics.volatilityIndex * 100)}%`,
      helper: `${analytics.totals.savingsRate}% savings rate`,
    },
  ];

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
      {cards.map((card) => (
        <Card key={card.id} style={{ flex: 1, minWidth: "45%" }}>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{card.label}</Text>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: "700", marginTop: 4 }}>{card.value}</Text>
          <Text style={{ color: colors.accent, fontSize: 12, marginTop: 4 }}>{card.helper}</Text>
        </Card>
      ))}
    </View>
  );
};
