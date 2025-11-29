import React, { useMemo } from "react";
import { View, Text } from "react-native";
import { ArrowUpRight, ArrowDownRight } from "lucide-react-native";
import { FinancialTransaction } from "../types/financial";
import { Card, SectionHeader, Button } from "./common";
import { colors, radius, spacing } from "../theme";
import { formatCurrency } from "../lib/financialAnalytics";

interface Props {
  transactions: FinancialTransaction[];
  onDelete: (id: string) => void;
}

export const TransactionList = ({ transactions, onDelete }: Props) => {
  const sorted = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions],
  );

  return (
    <Card>
      <SectionHeader title="Recent Activity" subtitle="Confidence reflects reliability of the data feed." />
      {sorted.length === 0 ? (
        <Text style={{ color: colors.muted, textAlign: "center", padding: spacing.lg }}>
          No transactions yet. Connect a stream or add a manual entry.
        </Text>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {sorted.map((transaction, index) => {
            const isIncome = transaction.type === "income";
            return (
              <View
                key={`tx-${transaction.id}-${index}`}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: spacing.sm,
                }}
              >
                <View style={{ flexDirection: "row", gap: spacing.sm, flex: 1 }}>
                  <View
                    style={{
                      padding: spacing.sm,
                      borderRadius: radius.sm,
                      backgroundColor: isIncome ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
                    }}
                  >
                    {isIncome ? <ArrowUpRight color="#22c55e" size={18} /> : <ArrowDownRight color="#ef4444" size={18} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: "700" }}>{transaction.description}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
                      {transaction.category} | {new Date(transaction.date).toLocaleDateString()} | {transaction.streamName}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
                      Confidence {Math.round(transaction.confidence * 100)}%
                    </Text>
                  </View>
                </View>
                <View style={{ alignItems: "flex-end", gap: spacing.xs }}>
                  <Text style={{ color: isIncome ? colors.success : colors.text, fontWeight: "700" }}>
                    {isIncome ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </Text>
                  <Button label="Delete" variant="outline" onPress={() => onDelete(transaction.id)} />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
};
