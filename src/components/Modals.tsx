import React, { useState } from "react";
import { Modal, View, Text, TextInput, Switch } from "react-native";
import { FinancialGoal } from "../types/financial";
import { Button } from "./common";
import { colors, radius, spacing } from "../theme";
import { useFinancialData } from "../hooks/useFinancialData";

interface GoalModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    targetAmount: number;
    deadline: string;
    priority: FinancialGoal["priority"];
    category: FinancialGoal["category"];
  }) => void;
}

export const GoalModal = ({ visible, onClose, onSave }: GoalModalProps) => {
  const [form, setForm] = useState({
    name: "",
    targetAmount: "",
    deadline: "",
    priority: "medium" as FinancialGoal["priority"],
    category: "safety_net" as FinancialGoal["category"],
  });

  const handleSubmit = () => {
    if (!form.name || !form.targetAmount || !form.deadline) return;
    onSave({
      name: form.name,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline,
      priority: form.priority,
      category: form.category,
    });
    setForm({ name: "", targetAmount: "", deadline: "", priority: "medium", category: "safety_net" });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
        <View style={{ backgroundColor: colors.card, padding: spacing.lg, borderRadius: radius.lg, width: "90%", gap: spacing.sm }}>
          <Text style={{ color: colors.text, fontWeight: "700", fontSize: 18 }}>Create Financial Goal</Text>
          <TextInput
            placeholder="Goal name"
            placeholderTextColor={colors.muted}
            value={form.name}
            onChangeText={(text) => setForm((prev) => ({ ...prev, name: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Target amount (INR)"
            placeholderTextColor={colors.muted}
            value={form.targetAmount}
            onChangeText={(text) => setForm((prev) => ({ ...prev, targetAmount: text }))}
            keyboardType="numeric"
            style={inputStyle}
          />
          <TextInput
            placeholder="Deadline (YYYY-MM-DD)"
            placeholderTextColor={colors.muted}
            value={form.deadline}
            onChangeText={(text) => setForm((prev) => ({ ...prev, deadline: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Priority: high | medium | low"
            placeholderTextColor={colors.muted}
            value={form.priority}
            onChangeText={(text) =>
              setForm((prev) => ({
                ...prev,
                priority: (text as FinancialGoal["priority"]) || "medium",
              }))
            }
            style={inputStyle}
          />
          <TextInput
            placeholder="Category: safety_net | investment | lifestyle | debt | other"
            placeholderTextColor={colors.muted}
            value={form.category}
            onChangeText={(text) =>
              setForm((prev) => ({
                ...prev,
                category: (text as FinancialGoal["category"]) || "safety_net",
              }))
            }
            style={inputStyle}
          />
          <View style={{ flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" }}>
            <Button label="Cancel" variant="outline" onPress={onClose} />
            <Button label="Save" onPress={handleSubmit} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface TransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (payload: {
    streamId: string;
    category: string;
    amount: number;
    description: string;
    date: string;
    type: "income" | "expense";
    irregular: boolean;
    recurring: boolean;
    confidence: number;
  }) => void;
  streams: ReturnType<typeof useFinancialData>["streams"];
}

export const TransactionModal = ({ visible, onClose, onSave, streams }: TransactionModalProps) => {
  const initialStream = streams.find((s) => s.status === "connected")?.id ?? streams[0]?.id ?? "";
  const [form, setForm] = useState({
    streamId: initialStream,
    category: "",
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    type: "expense" as "income" | "expense",
    irregular: true,
    recurring: false,
    confidence: 70,
  });

  const handleSubmit = () => {
    if (!form.streamId || !form.category || !form.amount) return;
    onSave({
      streamId: form.streamId,
      category: form.category,
      amount: Number(form.amount),
      description: form.description,
      date: form.date,
      type: form.type,
      irregular: form.irregular,
      recurring: form.recurring,
      confidence: form.confidence / 100,
    });
    setForm({
      streamId: initialStream,
      category: "",
      amount: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
      type: "expense",
      irregular: true,
      recurring: false,
      confidence: 70,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
        <View style={{ backgroundColor: colors.card, padding: spacing.lg, borderRadius: radius.lg, width: "90%", gap: spacing.sm }}>
          <Text style={{ color: colors.text, fontWeight: "700", fontSize: 18 }}>Track New Transaction</Text>
          <TextInput
            placeholder="Type: income | expense"
            placeholderTextColor={colors.muted}
            value={form.type}
            onChangeText={(text) =>
              setForm((prev) => ({
                ...prev,
                type: (text as "income" | "expense") || "expense",
              }))
            }
            style={inputStyle}
          />
          <TextInput
            placeholder="Stream ID"
            placeholderTextColor={colors.muted}
            value={form.streamId}
            onChangeText={(text) => setForm((prev) => ({ ...prev, streamId: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Category"
            placeholderTextColor={colors.muted}
            value={form.category}
            onChangeText={(text) => setForm((prev) => ({ ...prev, category: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Amount (INR)"
            placeholderTextColor={colors.muted}
            value={form.amount}
            onChangeText={(text) => setForm((prev) => ({ ...prev, amount: text }))}
            keyboardType="numeric"
            style={inputStyle}
          />
          <TextInput
            placeholder="Description"
            placeholderTextColor={colors.muted}
            value={form.description}
            onChangeText={(text) => setForm((prev) => ({ ...prev, description: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Date (YYYY-MM-DD)"
            placeholderTextColor={colors.muted}
            value={form.date}
            onChangeText={(text) => setForm((prev) => ({ ...prev, date: text }))}
            style={inputStyle}
          />
          <TextInput
            placeholder="Confidence (%)"
            placeholderTextColor={colors.muted}
            value={String(form.confidence)}
            onChangeText={(text) => setForm((prev) => ({ ...prev, confidence: Number(text || 0) }))}
            keyboardType="numeric"
            style={inputStyle}
          />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: colors.text }}>Irregular</Text>
            <Switch
              value={form.irregular}
              onValueChange={(value) => setForm((prev) => ({ ...prev, irregular: value }))}
              thumbColor={colors.primary}
            />
            <Text style={{ color: colors.text }}>Recurring</Text>
            <Switch
              value={form.recurring}
              onValueChange={(value) => setForm((prev) => ({ ...prev, recurring: value }))}
              thumbColor={colors.primary}
            />
          </View>
          <View style={{ flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" }}>
            <Button label="Cancel" variant="outline" onPress={onClose} />
            <Button label="Save" onPress={handleSubmit} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const inputStyle = {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.sm,
  padding: spacing.sm,
  color: colors.text,
};
