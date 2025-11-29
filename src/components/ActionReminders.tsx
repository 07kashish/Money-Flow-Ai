import React from "react";
import { View, Text } from "react-native";
import { AnalyticsSnapshot } from "../types/financial";
import { Card, SectionHeader, Badge } from "./common";
import { colors, radius, spacing } from "../theme";

interface Props {
  reminders: AnalyticsSnapshot["reminders"];
}

export const ActionReminders = ({ reminders }: Props) => (
  <Card>
    <SectionHeader title="Action Queue" subtitle="High-impact nudges generated from behaviour." />
    {reminders.length === 0 ? (
      <Text style={{ color: colors.muted }}>Keep tracking activity to generate personalised nudges.</Text>
    ) : (
      <View style={{ gap: spacing.sm }}>
        {reminders.map((reminder) => (
          <View
            key={reminder.id}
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
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "600" }}>{reminder.label}</Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Due {reminder.dueDate}</Text>
            </View>
            <Badge
              label={`${reminder.priority} priority`}
              tone={reminder.priority === "high" ? "danger" : reminder.priority === "medium" ? "warning" : "info"}
            />
          </View>
        ))}
      </View>
    )}
  </Card>
);
