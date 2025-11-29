import React from "react";
import { ScrollView, Text, View } from "react-native";
import { colors, spacing } from "../theme";
import { AICoachPanel } from "../components/AICoachPanel";
import { useTransactionStore } from "../state/transactionStore";

const CoachScreen = () => {
  const { transactions, goals, streams, analytics } = useTransactionStore();

  // If analytics is null, we might want to show a loading state or empty state, 
  // but AICoachPanel might handle it or we pass empty defaults.
  // For now, let's pass what we have. If analytics is null, we can't render the panel fully 
  // if it expects it.

  if (!analytics) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.muted }}>Loading financial data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: spacing.sm }}>AI Coach</Text>
      <AICoachPanel
        analytics={analytics}
        transactions={transactions}
        goals={goals}
        streams={streams}
      />
    </ScrollView>
  );
};

export default CoachScreen;
