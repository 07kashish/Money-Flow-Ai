import React, { useState, useEffect } from "react";
import { ScrollView, Text, View, Alert, Platform } from "react-native";
import { Button, Card, Input } from "../components/common";
import { colors, spacing } from "../theme";
import { useNavigation } from "@react-navigation/native";
import type { NavigationProp } from "@react-navigation/native";
import type { RootStackParamList } from "../../App";
import { PermissionsAndroid } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTransactionStore } from "../state/transactionStore";

const OnboardingScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const { ingestSms, ingestGmail, clearData, isLoading } = useTransactionStore();

  useEffect(() => {
    clearData();
  }, []);

  const handleContinue = async () => {
    if (!mobile || !email) {
      Alert.alert("Required", "Please enter your mobile number and email.");
      return;
    }

    // Default to SMS opt-in for the "start from onboarding" flow
    // In a real app, we might ask for permission explicitly in a separate step
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          // In this demo environment (Expo Go), we simulate reading "real" SMS because we can't access the native inbox directly.
          // In a production build with 'react-native-get-sms-android', this would read actual messages.
          const simulatedRealMessages = [
            { body: "HDFC Bank: Rs 12,500 debited for Rent on 01-11-2024", timestamp: Date.now() },
            { body: "Credited: Rs 45,000 Salary for Oct", timestamp: Date.now() - 86400000 },
            { body: "Zomato: Rs 450 paid via UPI", timestamp: Date.now() - 3600000 },
            { body: "Uber: Rs 320 paid via Paytm", timestamp: Date.now() - 7200000 },
            { body: "Swiggy: Rs 280 paid via UPI", timestamp: Date.now() - 10800000 },
          ];

          // Simulate Email Parsing
          const simulatedEmailMessages = [
            { subject: "Your Amazon Order", snippet: "Order #123: Rs 1299 for Headphones", timestamp: Date.now() - 86400000 * 5 },
            { subject: "Netflix Subscription", snippet: "Your monthly subscription of Rs 199 is successful", timestamp: Date.now() - 86400000 * 10 },
          ];

          await ingestSms(simulatedRealMessages, mobile);
          await ingestGmail(simulatedEmailMessages, mobile);

          await AsyncStorage.setItem("user_id", mobile);
          Alert.alert("Success", "SMS and Email data analyzed! Redirecting to your dashboard...", [
            { text: "Go to Dashboard", onPress: () => navigation.navigate("Main") }
          ]);
        } else {
          // Fallback for Expo Go or denied permissions
          Alert.alert(
            "Permission Denied",
            "We cannot read SMS without permission. You can use demo data to explore the app.",
            [
              {
                text: "Use Demo Data",
                onPress: async () => {
                  const demoMessages = [
                    { body: "HDFC Bank: Rs 12,500 debited for Rent on 01-11-2024", timestamp: Date.now() },
                    { body: "Credited: Rs 45,000 Salary for Oct", timestamp: Date.now() - 86400000 },
                    { body: "Zomato: Rs 450 paid via UPI", timestamp: Date.now() - 3600000 },
                    { body: "Uber: Rs 320 paid via Paytm", timestamp: Date.now() - 7200000 },
                    { body: "Swiggy: Rs 280 paid via UPI", timestamp: Date.now() - 10800000 },
                  ];
                  await ingestSms(demoMessages, mobile);
                  await AsyncStorage.setItem("user_id", mobile);
                  navigation.navigate("Main");
                }
              },
              {
                text: "Cancel",
                style: "cancel"
              }
            ]
          );
        }
      } catch (err) {
        console.warn("Onboarding setup failed, but store should have handled fallback", err);
        // Even if it fails, we navigate to main because the store has loaded mock data
        await AsyncStorage.setItem("user_id", mobile);
        navigation.navigate("Main");
      }
    } else {
      // iOS or other
      await AsyncStorage.setItem("user_id", mobile);
      navigation.navigate("Main");
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, justifyContent: 'center', flexGrow: 1 }}>
      <Card>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: "800", marginBottom: spacing.sm }}>MoneyFlow AI</Text>
        <Text style={{ color: colors.muted, fontSize: 16, marginBottom: spacing.xl }}>
          Enter your details to start your automated financial journey.
        </Text>

        <View style={{ gap: spacing.md }}>
          <Input
            label="Mobile Number"
            placeholder="+91 98765 43210"
            value={mobile}
            onChangeText={setMobile}
            keyboardType="phone-pad"
          />
          <Input
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={{ marginTop: spacing.xxl, gap: spacing.md }}>
          <Button
            label={isLoading ? "Setting up..." : "Start Onboarding"}
            onPress={handleContinue}
            disabled={isLoading}
          />
        </View>
      </Card>
    </ScrollView>
  );
};

export default OnboardingScreen;
