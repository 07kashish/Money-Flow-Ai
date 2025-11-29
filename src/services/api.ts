import Constants from "expo-constants";

const getBackendUrl = () => {
  const url =
    Constants?.expoConfig?.extra?.BACKEND_URL ||
    (Constants as any)?.manifest2?.extra?.expoClient?.extra?.BACKEND_URL ||
    (Constants as any)?.manifest?.extra?.BACKEND_URL ||
    process.env.EXPO_PUBLIC_BACKEND_URL ||
    "http://192.168.29.132:8000";

  // If running on Android Emulator, localhost needs to be 10.0.2.2
  // This is a simple heuristic; in production, you'd use a real domain.
  return url;
};

const BASE_URL = getBackendUrl();
console.log("API Initialized with BASE_URL:", BASE_URL);

export const api = {
  ingestSms: async (messages: { body: string; timestamp: number }[], userId: string) => {
    const response = await fetch(`${BASE_URL}/ingest/sms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
      },
      body: JSON.stringify({
        source: "sms",
        messages: messages.map(m => ({
          body: m.body,
          timestamp: m.timestamp,
          merchant: "", // Parser will extract this
        })),
      }),
    });
    if (!response.ok) throw new Error("Failed to ingest SMS");
    return response.json();
  },

  ingestGmail: async (messages: { subject: string; snippet: string; timestamp: number }[], userId: string) => {
    const response = await fetch(`${BASE_URL}/ingest/gmail`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
      },
      body: JSON.stringify({
        source: "gmail",
        messages: messages.map(m => ({
          subject: m.subject,
          snippet: m.snippet,
          timestamp: m.timestamp,
          merchant: "", // Parser will extract this
        })),
      }),
    });
    if (!response.ok) throw new Error("Failed to ingest Gmail");
    return response.json();
  },

  askCoach: async (question: string, userId: string) => {
    const response = await fetch(`${BASE_URL}/ai/coach`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
      },
      body: JSON.stringify({
        question,
      }),
    });
    if (!response.ok) throw new Error("Failed to get coach response");
    return response.json();
  },

  fetchTransactions: async (userId: string) => {
    const response = await fetch(`${BASE_URL}/transactions?user_id=${userId}`);
    if (!response.ok) throw new Error("Failed to fetch transactions");
    return response.json();
  },

  getHealthCheck: async (userId: string) => {
    const response = await fetch(`${BASE_URL}/ai/health-check`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
      },
    });
    if (!response.ok) throw new Error("Failed to get health check");
    return response.json();
  },

  uploadPdf: async (fileUri: string, fileName: string, fileType: string, userId: string) => {
    const formData = new FormData();
    formData.append("file", {
      uri: fileUri,
      name: fileName,
      type: fileType,
    } as any);

    const response = await fetch(`${BASE_URL}/ingest/pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
        "X-User-Id": userId,
      },
      body: formData,
    });

    if (!response.ok) throw new Error("Failed to upload PDF");
    return response.json();
  },
};
