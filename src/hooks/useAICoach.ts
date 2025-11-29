import { useCallback, useState } from "react";
import { AnalyticsSnapshot, DataStream, FinancialGoal, FinancialTransaction } from "../types/financial";
import { fetchCoachAdvice } from "../services/aiClient";

export interface CoachMessage {
    role: "user" | "assistant";
    content: string;
    timestamp: string;
}

interface UseAICoachProps {
    analytics: AnalyticsSnapshot;
    transactions: FinancialTransaction[];
    goals: FinancialGoal[];
    streams: DataStream[];
}

export const useAICoach = ({
    analytics,
    transactions,
    goals,
    streams,
}: UseAICoachProps) => {
    const [messages, setMessages] = useState<CoachMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const askCoach = useCallback(
        async (question?: string) => {
            setLoading(true);
            setError(null);
            try {
                if (question) {
                    setMessages((prev) => [
                        ...prev,
                        {
                            role: "user",
                            content: question,
                            timestamp: new Date().toISOString(),
                        },
                    ]);
                }
                const advice = await fetchCoachAdvice({
                    analytics,
                    transactions,
                    goals,
                    streams,
                    question,
                });
                setMessages((prev) => [
                    ...prev,
                    {
                        role: "assistant",
                        content: advice,
                        timestamp: new Date().toISOString(),
                    },
                ]);
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : "Unable to connect to AI Coach. Please try again.";
                setError(message);
            } finally {
                setLoading(false);
            }
        },
        [analytics, transactions, goals, streams],
    );

    const resetConversation = () => {
        setMessages([]);
        setError(null);
    };

    return {
        messages,
        loading,
        error,
        askCoach,
        resetConversation,
    };
};
