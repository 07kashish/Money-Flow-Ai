import React from "react";
import { VictoryArea, VictoryAxis, VictoryChart, VictoryGroup, VictoryTheme } from "victory-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card, SectionHeader } from "./common";
import { colors } from "../theme";

interface Props {
  analytics: AnalyticsSnapshot;
}

export const CashflowChart = ({ analytics }: Props) => {
  const data = analytics.monthlySummaries.map((month) => ({
    month: month.month,
    income: Math.round(month.income),
    expenses: Math.round(month.expenses),
  }));

  return (
    <Card>
      <SectionHeader title="Cashflow Pulse" subtitle="Income vs spending each month" />
      <VictoryChart
        height={240}
        padding={{ left: 60, right: 30, top: 20, bottom: 40 }}
        theme={VictoryTheme.material}
        domainPadding={{ x: 16, y: 20 }}
      >
        <VictoryAxis
          tickFormat={(t) => t}
          style={{ tickLabels: { fill: colors.muted, fontSize: 10 }, axis: { stroke: colors.border } }}
        />
        <VictoryAxis
          dependentAxis
          tickFormat={(t) => `${Math.round(t / 1000)}k`}
          style={{ tickLabels: { fill: colors.muted, fontSize: 10 }, axis: { stroke: colors.border } }}
        />
        <VictoryGroup>
          <VictoryArea
            interpolation="monotoneX"
            data={data}
            x="month"
            y="income"
            style={{
              data: { fill: "rgba(124,58,237,0.35)", stroke: colors.primary, strokeWidth: 2 },
            }}
          />
          <VictoryArea
            interpolation="monotoneX"
            data={data}
            x="month"
            y="expenses"
            style={{
              data: { fill: "rgba(239,68,68,0.25)", stroke: "#ef4444", strokeWidth: 2 },
            }}
          />
        </VictoryGroup>
      </VictoryChart>
    </Card>
  );
};
