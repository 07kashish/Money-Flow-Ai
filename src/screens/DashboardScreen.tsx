import React, { useState, useEffect } from "react";
import { ActivityIndicator, ScrollView, Text, View, RefreshControl, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sparkles, Plus, Upload } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";

import { colors, spacing } from "../theme";
import { useTransactionStore } from "../state/transactionStore";
import { Button, Card } from "../components/common";
import { AnalyticsSummary } from "../components/AnalyticsSummary";
import { CashflowChart } from "../components/CashflowChart";
import { SpendingBreakdown } from "../components/SpendingBreakdown";
import { ProjectionsPanel } from "../components/ProjectionsPanel";
import { RiskAlertsPanel } from "../components/RiskAlertsPanel";
import { TransactionList } from "../components/TransactionList";
import { TransactionModal } from "../components/Modals";
import { DataStreamsPanel } from "../components/DataStreamsPanel";
import { GoalsPanel } from "../components/GoalsPanel";
import { ActionReminders } from "../components/ActionReminders";
import { api } from "../services/api";

const Header = ({ onAddTx }: { onAddTx: () => void }) => (
  <View
    style={{
      padding: spacing.lg,
      borderBottomWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: colors.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Sparkles color="#fff" size={24} />
      </View>
      <View>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>MoneyFlow AI</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }}>Financial Coach</Text>
      </View>
    </View>
    <Button label="Add" icon={<Plus color="#fff" size={16} />} onPress={onAddTx} size="sm" />
  </View>
);

const HealthCoachWidget = ({ data, loading }: { data: any, loading: boolean }) => {
  if (loading) return (
    <Card>
      <ActivityIndicator color={colors.primary} />
      <Text style={{ textAlign: 'center', color: colors.muted, marginTop: spacing.sm }}>AI Coach analyzing your finances...</Text>
    </Card>
  );

  if (!data) return null;

  return (
    <Card style={{ backgroundColor: colors.primary + "10", borderColor: colors.primary }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md }}>
        <Sparkles color={colors.primary} size={20} />
        <Text style={{ fontSize: 18, fontWeight: "700", color: colors.primary }}>AI Health Check</Text>
      </View>

      <View style={{ gap: spacing.md }}>
        <View>
          <Text style={{ fontWeight: "600", color: colors.text, marginBottom: 4 }}>💰 Saving Tip</Text>
          <Text style={{ color: colors.muted, lineHeight: 20 }}>{data.saving_tip}</Text>
        </View>

        <View>
          <Text style={{ fontWeight: "600", color: colors.text, marginBottom: 4 }}>📈 Investment Insight</Text>
          <Text style={{ color: colors.muted, lineHeight: 20 }}>{data.investment_tip}</Text>
        </View>

        <View>
          <Text style={{ fontWeight: "600", color: colors.text, marginBottom: 4 }}>📊 Earnings View</Text>
          <Text style={{ color: colors.muted, lineHeight: 20 }}>{data.earnings_tip}</Text>
        </View>
      </View>
    </Card>
  );
};

const DashboardScreen = () => {
  const {
    transactions,
    analytics,
    streams,
    goals,
    addTransaction,
    setGoals,
    setStreams,
    refreshAnalytics,
    fetchData,
    isLoading
  } = useTransactionStore();

  const navigation = useNavigation();
  const [showTxModal, setShowTxModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [healthCheck, setHealthCheck] = useState<any>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const storedId = await AsyncStorage.getItem("user_id");
      if (!storedId) {
        (navigation as any).reset({
          index: 0,
          routes: [{ name: 'Landing' }],
        });
        return;
      }
      setUserId(storedId);
      fetchData(storedId);
      fetchHealthCheck(storedId);
    };
    checkUser();
  }, []);

  const fetchHealthCheck = async (uid: string) => {
    setLoadingHealth(true);
    try {
      const data = await api.getHealthCheck(uid);
      setHealthCheck(data);
    } catch (err) {
      console.warn("Failed to load health check", err);
    } finally {
      setLoadingHealth(false);
    }
  };

  const onRefresh = React.useCallback(async () => {
    if (!userId) return;
    setRefreshing(true);
    await fetchData(userId);
    await fetchHealthCheck(userId);
    setRefreshing(false);
  }, [userId, fetchData]);

  // Handlers for panels
  const handleSyncStream = (id: string) => {
    console.log("Syncing stream", id);
  };

  const handleConnectStream = (id: string) => {
    console.log("Connect stream", id);
  };

  const handleUpdateGoal = (id: string, amount: number) => {
    const newGoals = goals.map(g => g.id === id ? { ...g, currentAmount: amount } : g);
    setGoals(newGoals);
  };

  const handleUploadPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      if (!userId) return;

      setLoadingHealth(true);

      await api.uploadPdf(file.uri, file.name, file.mimeType || "application/pdf", userId);

      Alert.alert("Success", "Statement uploaded and processed by AI!");

      await fetchData(userId);
      await fetchHealthCheck(userId);

    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to upload statement");
    } finally {
      setLoadingHealth(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Header onAddTx={() => setShowTxModal(true)} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <HealthCoachWidget data={healthCheck} loading={loadingHealth} />

        {/* Quick Actions */}
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
          <Button
            label="Upload PDF"
            variant="primary"
            size="sm"
            icon={<Upload color="#fff" size={16} />}
            onPress={handleUploadPdf}
          />
          <Button label="Transactions" variant="outline" size="sm" onPress={() => (navigation as any).navigate('Transactions')} />
          <Button label="Budgets" variant="outline" size="sm" onPress={() => (navigation as any).navigate('Budgets')} />
          <Button label="Coach" variant="outline" size="sm" onPress={() => (navigation as any).navigate('Coach')} />
        </View>

        {analytics ? (
          <>
            <AnalyticsSummary analytics={analytics} />
            <ActionReminders reminders={analytics.reminders} />
            <CashflowChart analytics={analytics} />
            <DataStreamsPanel
              streams={streams}
              onSync={handleSyncStream}
              onConnect={handleConnectStream}
              activeSync={null}
            />
            <SpendingBreakdown analytics={analytics} />
            <GoalsPanel
              goals={goals}
              onUpdate={handleUpdateGoal}
              onOpenCreate={() => { }}
            />
            <ProjectionsPanel analytics={analytics} />
            <RiskAlertsPanel analytics={analytics} />
            <TransactionList transactions={transactions} onDelete={() => { }} />
          </>
        ) : (
          <View style={{ alignItems: 'center', marginTop: spacing.xxl }}>
            <Text style={{ color: colors.muted }}>No data yet. Add a transaction or sync SMS!</Text>
          </View>
        )}
      </ScrollView>

      <TransactionModal
        visible={showTxModal}
        onClose={() => setShowTxModal(false)}
        onSave={(tx) => {
          const newTx = {
            ...tx,
            id: Math.random().toString(36).substr(2, 9),
            streamName: "Manual",
            confidence: 1,
            recurring: false,
          };
          addTransaction(newTx);
        }}
        streams={streams}
      />
    </SafeAreaView>
  );
};

export default DashboardScreen;
