import Constants from "expo-constants";
import { AnalyticsSnapshot, DataStream, FinancialGoal, FinancialTransaction } from "../types/financial";

export interface CoachRequestPayload {
    analytics: AnalyticsSnapshot;
    transactions: FinancialTransaction[];
    goals: FinancialGoal[];
    streams: DataStream[];
    question?: string;
}

interface CoachResponse {
    insight: string;
    impact: string;
    action: string;
    ask: string;
    stability_score: number;
    forecast_next_income: number;
    next_expected_date?: string | null;
    raw_llm?: string | null;
}

const getBackendUrl = () => {
    const url =
        Constants?.expoConfig?.extra?.BACKEND_URL ||
        (Constants as any)?.manifest2?.extra?.expoClient?.extra?.BACKEND_URL ||
        (Constants as any)?.manifest?.extra?.BACKEND_URL ||
        process.env.EXPO_PUBLIC_BACKEND_URL ||
        "http://localhost:8000";
    return url;
};

export const fetchCoachAdvice = async (payload: CoachRequestPayload): Promise<string> => {
    const backend = getBackendUrl();
    if (!backend) {
        throw new Error("BACKEND_URL not configured");
    }

    // We send the question and a summary of the context.
    // Sending the entire transaction history might be too large for some payloads,
    // but for now we'll send what we have or a simplified version.

    const body = {
        question: payload.question || "Analyze my financial health",
        context: {
            analytics: payload.analytics,
            goals: payload.goals,
            // Simplify streams to avoid circular refs or too much data
            streams: payload.streams.map(s => ({ name: s.name, status: s.status, reliability: s.reliability })),
            // Send last 10 transactions to save tokens
            recent_transactions: payload.transactions.slice(0, 10).map(t => ({
                date: t.date,
                amount: t.amount,
                category: t.category,
                merchant: t.streamName, // using streamName as merchant proxy if needed
                type: t.type
            }))
        }
    };

    const response = await fetch(`${backend}/ai/coach`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Coach API error ${response.status}: ${text}`);
    }

    const data = (await response.json()) as CoachResponse;

    // If the backend returns structured advice
    if (data.insight) {
        return `${data.insight}\n\n**Impact:** ${data.impact}\n\n**Action:** ${data.action}\n\n**Ask:** ${data.ask}`;
    }

    // Fallback
    return data.raw_llm || "I analyzed your data but couldn't generate specific advice.";
};
