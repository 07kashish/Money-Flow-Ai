import React from "react";
import { ScrollView, Text, View } from "react-native";
import { colors, spacing } from "../theme";
import { TransactionList } from "../components/TransactionList";
import { useTransactionStore } from "../state/transactionStore";

const TransactionsScreen = () => {
  const { transactions, deleteTransaction } = useTransactionStore();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: spacing.sm }}>Transactions</Text>
      <TransactionList transactions={transactions} onDelete={deleteTransaction} />
    </ScrollView>
  );
};

export default TransactionsScreen;
