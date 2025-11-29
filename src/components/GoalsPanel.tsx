import React from "react";
import { View, Text, TextInput } from "react-native";
import { Target } from "lucide-react-native";
import { FinancialGoal } from "../types/financial";
import { Card, SectionHeader, Badge, Button } from "./common";
import { colors, radius, spacing } from "../theme";
import { formatCurrency } from "../lib/financialAnalytics";

interface Props {
  goals: FinancialGoal[];
  onUpdate: (goalId: string, amount: number) => void;
  onOpenCreate: () => void;
}

export const GoalsPanel = ({ goals, onUpdate, onOpenCreate }: Props) => (
  <Card>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <SectionHeader title="Goals & Commitments" subtitle="How irregular cash fuels long-term priorities" />
      <Button label="Add Goal" variant="outline" icon={<Target color={colors.text} size={16} />} onPress={onOpenCreate} />
    </View>
    {goals.length === 0 ? (
      <Text style={{ color: colors.muted }}>Create a goal to start measuring progress.</Text>
    ) : (
      <View style={{ gap: spacing.sm }}>
        {goals.map((goal) => {
          const progress = goal.targetAmount > 0 ? Math.round((goal.currentAmount / goal.targetAmount) * 100) : 0;
          const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
          return (
            <View
              key={goal.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.md,
                padding: spacing.md,
                borderWidth: 1,
                borderColor: colors.border,
                gap: spacing.xs,
              }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: colors.text, fontWeight: "700" }}>{goal.name}</Text>
                <Badge
                  label={goal.priority.toUpperCase()}
                  tone={goal.priority === "high" ? "danger" : goal.priority === "medium" ? "warning" : "info"}
                />
              </View>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                Due {new Date(goal.deadline).toLocaleDateString()} | Target {formatCurrency(goal.targetAmount)}
              </Text>
              <View
                style={{
                  height: 8,
                  backgroundColor: colors.card,
                  borderRadius: radius.sm,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    width: `${Math.min(progress, 100)}%`,
                    backgroundColor: colors.primary,
                    height: "100%",
                  }}
                />
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{formatCurrency(goal.currentAmount)} funded</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{formatCurrency(remaining)} remaining</Text>
              </View>
              <TextInput
                placeholder="Update funded amount"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: spacing.sm,
                  borderRadius: radius.sm,
                  color: colors.text,
                }}
                defaultValue={goal.currentAmount.toString()}
                onEndEditing={(event) => onUpdate(goal.id, Number(event.nativeEvent.text || 0))}
              />
            </View>
          );
        })}
      </View>
    )}
  </Card>
);
