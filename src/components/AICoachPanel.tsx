import React, { useState } from "react";
import { View, Text, TextInput, ScrollView } from "react-native";
import { Sparkles, Send } from "lucide-react-native";
import { AnalyticsSnapshot, FinancialGoal, FinancialTransaction, DataStream } from "../types/financial";
import { Card, SectionHeader, Badge, Button } from "./common";
import { colors, radius, spacing } from "../theme";
import { useAICoach } from "../hooks/useAICoach";

interface Props {
  analytics: AnalyticsSnapshot;
  transactions: FinancialTransaction[];
  goals: FinancialGoal[];
  streams: DataStream[];
}

export const AICoachPanel = ({ analytics, transactions, goals, streams }: Props) => {
  const [question, setQuestion] = useState("");
  const { messages, loading, error, askCoach, resetConversation } = useAICoach({
    analytics,
    transactions,
    goals,
    streams,
  });

  const quickPrompts = [
    "How should I smooth cashflow if gigs slow down next month?",
    "Create a plan to hit my emergency fund target faster.",
    "What risky spending should I watch this week?",
  ];

  const handleAsk = async (prompt?: string) => {
    const text = prompt ?? question.trim();
    if (!text && !prompt) {
      await askCoach();
      return;
    }
    await askCoach(text);
    setQuestion("");
  };

  return (
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <SectionHeader title="AI Money Coach" subtitle="AI analyses your live data and drafts next steps." />
        <View style={{ flexDirection: "row", gap: spacing.xs }}>
          <Badge label={`${analytics.dataCoverage.connectedStreams} sources`} tone="info" />
          <Badge label={`Freshness ~${analytics.dataCoverage.freshnessDays}d`} tone="info" />
        </View>
      </View>
      <TextInput
        value={question}
        onChangeText={setQuestion}
        placeholder="Ask for a plan or run a proactive scan..."
        placeholderTextColor={colors.muted}
        multiline
        style={{
          backgroundColor: colors.surface,
          color: colors.text,
          padding: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          minHeight: 100,
        }}
      />
      <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
        <Button
          label="Generate proactive brief"
          icon={<Sparkles color="#fff" size={16} />}
          onPress={() => handleAsk()}
          loading={loading}
        />
        <Button
          label="Ask follow-up"
          variant="outline"
          icon={<Send color={colors.text} size={16} />}
          onPress={() => handleAsk(question)}
          disabled={!question.trim() || loading}
        />
        <Button label="Reset" variant="ghost" onPress={() => resetConversation()} disabled={messages.length === 0 || loading} />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.sm }}>
        {quickPrompts.map((prompt) => (
          <Button
            key={prompt}
            label={prompt}
            variant="outline"
            onPress={() => handleAsk(prompt)}
            disabled={loading}
          />
        ))}
      </View>
      <View
        style={{
          marginTop: spacing.md,
          padding: spacing.md,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          maxHeight: 260,
        }}
      >
        {messages.length === 0 ? (
          <Text style={{ color: colors.muted }}>No conversation yet.</Text>
        ) : (
          <ScrollView style={{ flex: 1 }}>
            {messages.map((message) => (
              <View key={message.timestamp} style={{ marginBottom: spacing.sm }}>
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {message.role.toUpperCase()} - {new Date(message.timestamp).toLocaleString()}
                </Text>
                {message.content.split("\n").map((line, idx) => (
                  <Text key={`${message.timestamp}-${idx}`} style={{ color: colors.text, marginTop: 4 }}>
                    {line}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>
        )}
        {error ? <Text style={{ color: colors.danger, marginTop: spacing.sm }}>{error}</Text> : null}
      </View>
    </Card>
  );
};
