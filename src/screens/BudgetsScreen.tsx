import React from "react";
import { ScrollView, Text, View } from "react-native";
import { colors, spacing } from "../theme";
import { Card } from "../components/common";
import { useTransactionStore } from "../state/transactionStore";
import { formatCurrency } from "../lib/financialAnalytics";

const BudgetsScreen = () => {
  const { analytics } = useTransactionStore();

  if (!analytics) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.muted }}>Loading data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>Budgets & Goals</Text>
      <Card>
        <Text style={{ color: colors.text, fontWeight: "700" }}>Volatility-aware envelope</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.xs }}>
          Base budgets on your lowest projected income month. Stability score: {analytics.volatilityIndex.toFixed(2)}.
        </Text>
        <Text style={{ color: colors.text, marginTop: spacing.sm }}>
          Suggested essentials cap: {formatCurrency(analytics.totals.trailingIncome * 0.6)}
        </Text>
        <Text style={{ color: colors.text, marginTop: spacing.xs }}>
          Suggested goals allocation: {formatCurrency(analytics.totals.trailingIncome * 0.2)}
        </Text>
      </Card>
    </ScrollView>
  );
};

export default BudgetsScreen;
