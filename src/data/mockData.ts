import { FinancialTransaction, FinancialGoal, DataStream, AnalyticsSnapshot } from "../types/financial";

export const MOCK_SMS_TRANSACTIONS: FinancialTransaction[] = [
    {
        id: "tx-1",
        streamId: "sms",
        streamName: "HDFC Bank",
        category: "Housing",
        amount: 12500,
        description: "Rent Payment for November",
        date: new Date().toISOString(),
        type: "expense",
        confidence: 1,
        recurring: true,
    },
    {
        id: "tx-2",
        streamId: "sms",
        streamName: "Salary",
        category: "Income",
        amount: 45000,
        description: "Salary Credited for October",
        date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        type: "income",
        confidence: 1,
        recurring: true,
    },
    {
        id: "tx-3",
        streamId: "sms",
        streamName: "Zomato",
        category: "Food",
        amount: 450,
        description: "Dinner at Pizza Hut",
        date: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
        type: "expense",
        confidence: 0.9,
    },
    {
        id: "tx-4",
        streamId: "sms",
        streamName: "Uber",
        category: "Transport",
        amount: 320,
        description: "Ride to Office",
        date: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
        type: "expense",
        confidence: 0.9,
    },
    {
        id: "tx-5",
        streamId: "sms",
        streamName: "Swiggy",
        category: "Food",
        amount: 280,
        description: "Lunch Order",
        date: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
        type: "expense",
        confidence: 0.9,
    },
];

export const MOCK_EMAIL_TRANSACTIONS: FinancialTransaction[] = [
    {
        id: "tx-6",
        streamId: "email",
        streamName: "Netflix",
        category: "Entertainment",
        amount: 199,
        description: "Monthly Subscription",
        date: new Date(Date.now() - 86400000 * 10).toISOString(), // 10 days ago
        type: "expense",
        confidence: 1,
        recurring: true,
    },
    {
        id: "tx-7",
        streamId: "email",
        streamName: "Amazon",
        category: "Shopping",
        amount: 1299,
        description: "Headphones",
        date: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
        type: "expense",
        confidence: 0.8,
    },
];

// Combine for backward compatibility if needed, or just use the split ones
export const MOCK_TRANSACTIONS = [...MOCK_SMS_TRANSACTIONS, ...MOCK_EMAIL_TRANSACTIONS];

export const MOCK_GOALS: FinancialGoal[] = [
    {
        id: "goal-1",
        name: "Emergency Fund",
        targetAmount: 100000,
        currentAmount: 25000,
        deadline: "2024-12-31",
        priority: "high",
        category: "safety_net",
    },
    {
        id: "goal-2",
        name: "New Laptop",
        targetAmount: 80000,
        currentAmount: 15000,
        deadline: "2024-06-30",
        priority: "medium",
        category: "lifestyle",
    },
];

export const MOCK_STREAMS: DataStream[] = [
    {
        id: "sms",
        name: "SMS Parser",
        description: "Reads transaction SMS",
        status: "connected",
        lastSynced: new Date().toISOString(),
        frequency: "realtime",
        reliability: 0.9,
        supportsIncome: true,
        supportsExpense: true,
    },
];
