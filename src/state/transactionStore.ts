import { create } from "zustand";
import { FinancialTransaction, FinancialGoal, DataStream, AnalyticsSnapshot } from "../types/financial";
import { buildAnalyticsSnapshot } from "../lib/financialAnalytics";
import { api } from "../services/api";

interface TransactionState {
    transactions: FinancialTransaction[];
    goals: FinancialGoal[];
    streams: DataStream[];
    analytics: AnalyticsSnapshot | null;
    isLoading: boolean;

    // Actions
    setTransactions: (txs: FinancialTransaction[]) => void;
    addTransaction: (tx: FinancialTransaction) => void;
    addTransactions: (txs: FinancialTransaction[]) => void;
    deleteTransaction: (id: string) => void;
    setGoals: (goals: FinancialGoal[]) => void;
    setStreams: (streams: DataStream[]) => void;
    refreshAnalytics: () => void;
    clearData: () => void;

    // Async Actions
    ingestSms: (messages: any[], userId: string) => Promise<void>;
    ingestGmail: (messages: any[], userId: string) => Promise<void>;
    fetchData: (userId: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
    transactions: [],
    goals: [],
    streams: [],
    analytics: null,
    isLoading: false,

    setTransactions: (transactions) => {
        set({ transactions });
        get().refreshAnalytics();
    },

    addTransaction: (tx) => {
        set((state) => {
            const newTxs = [tx, ...state.transactions];
            return { transactions: newTxs };
        });
        get().refreshAnalytics();
    },

    addTransactions: (txs) => {
        set((state) => {
            // Avoid duplicates by ID
            const existingIds = new Set(state.transactions.map(t => t.id));
            const newUniqueTxs = txs.filter(t => !existingIds.has(t.id));
            return { transactions: [...newUniqueTxs, ...state.transactions] };
        });
        get().refreshAnalytics();
    },

    deleteTransaction: (id) => {
        set((state) => ({
            transactions: state.transactions.filter((t) => t.id !== id),
        }));
        get().refreshAnalytics();
    },

    setGoals: (goals) => {
        set({ goals });
        get().refreshAnalytics();
    },

    setStreams: (streams) => {
        set({ streams });
        get().refreshAnalytics();
    },

    clearData: () => {
        set({ transactions: [], goals: [], streams: [], analytics: null });
    },

    refreshAnalytics: () => {
        const { transactions, goals, streams } = get();
        // If no transactions, analytics should probably be null or empty snapshot
        if (transactions.length === 0 && goals.length === 0 && streams.length === 0) {
            set({ analytics: null });
            return;
        }
        const analytics = buildAnalyticsSnapshot(transactions, goals, streams);
        set({ analytics });
    },

    ingestSms: async (messages, userId) => {
        set({ isLoading: true });
        try {
            await api.ingestSms(messages, userId);
            // After ingest, fetch fresh data
            await get().fetchData(userId);
        } catch (error) {
            console.warn("Ingest SMS failed, falling back to mock SMS data", error);
            // Fallback to mock SMS data ONLY
            const { MOCK_SMS_TRANSACTIONS, MOCK_GOALS, MOCK_STREAMS } = require("../data/mockData");
            get().addTransactions(MOCK_SMS_TRANSACTIONS);
            // Also ensure goals/streams are present if empty
            if (get().goals.length === 0) set({ goals: MOCK_GOALS });
            if (get().streams.length === 0) set({ streams: MOCK_STREAMS });

            get().refreshAnalytics();
        } finally {
            set({ isLoading: false });
        }
    },

    ingestGmail: async (messages, userId) => {
        set({ isLoading: true });
        try {
            await api.ingestGmail(messages, userId);
            await get().fetchData(userId);
        } catch (error) {
            console.warn("Gmail ingest failed, falling back to mock Email data", error);
            // Fallback to mock Email data ONLY
            const { MOCK_EMAIL_TRANSACTIONS, MOCK_GOALS, MOCK_STREAMS } = require("../data/mockData");
            get().addTransactions(MOCK_EMAIL_TRANSACTIONS);

            // Also ensure goals/streams are present if empty
            if (get().goals.length === 0) set({ goals: MOCK_GOALS });
            if (get().streams.length === 0) set({ streams: MOCK_STREAMS });

            get().refreshAnalytics();
        } finally {
            set({ isLoading: false });
        }
    },

    fetchData: async (userId) => {
        set({ isLoading: true });
        try {
            const transactions = await api.fetchTransactions(userId);
            set({ transactions });
            get().refreshAnalytics();
        } catch (error) {
            console.warn("Fetch failed, falling back to mock data", error);
            // Fallback to mock data
            const { MOCK_TRANSACTIONS, MOCK_GOALS, MOCK_STREAMS } = require("../data/mockData");
            set({
                transactions: MOCK_TRANSACTIONS,
                goals: MOCK_GOALS,
                streams: MOCK_STREAMS
            });
            get().refreshAnalytics();
        } finally {
            set({ isLoading: false });
        }
    },
}));
