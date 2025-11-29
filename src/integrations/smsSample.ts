import * as SMS from "expo-sms";
import { Platform, PermissionsAndroid } from "react-native";

// Sample: request permission and parse SMS body to send to backend/edge function.
export async function requestSmsPermission() {
  if (Platform.OS !== "android") return true;
  const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_SMS);
  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export async function ingestSampleSms(sendToBackend: (messages: { body: string; timestamp: number }[]) => Promise<void>) {
  const ok = await requestSmsPermission();
  if (!ok) return;
  // In production, use a native module for inbox access; Expo SMS only composes.
  const sample = [
    {
      body: "ICICI: Debit of INR 1,250 at AMAZON on 2024-11-28. Avl bal 52,300.",
      timestamp: Date.now(),
    },
  ];
  await sendToBackend(sample);
}
