export type TransactionKind = "income" | "expense";

export type DataStreamStatus = "connected" | "syncing" | "error" | "disconnected";

export interface DataStream {
  id: string;
  name: string;
  description: string;
  status: DataStreamStatus;
  lastSynced?: string;
  frequency: "realtime" | "daily" | "weekly" | "monthly";
  reliability: number;
  supportsIncome: boolean;
  supportsExpense: boolean;
}

export interface FinancialTransaction {
  id: string;
  streamId: string;
  streamName: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  type: TransactionKind;
  confidence: number;
  irregular?: boolean;
  recurring?: boolean;
  tags?: string[];
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  priority: "high" | "medium" | "low";
  category: "safety_net" | "investment" | "lifestyle" | "debt" | "other";
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
  net: number;
  irregularIncome: number;
}

export interface SpendingBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  trend: "up" | "down" | "steady";
}

export interface RiskAlert {
  id: string;
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  metric?: string;
  recommendedAction: string;
}

export interface Reminder {
  id: string;
  label: string;
  dueDate: string;
  category: "habit" | "cashflow" | "goal" | "data";
  priority: "high" | "medium" | "low";
}

export interface Insight {
  id: string;
  headline: string;
  detail: string;
  indicator: "positive" | "negative" | "neutral";
}

export interface Projection {
  month: string;
  income: number;
  expenses: number;
  net: number;
  expectedSavings: number;
}

export interface AnalyticsSnapshot {
  totals: {
    balance: number;
    trailingIncome: number;
    trailingExpenses: number;
    savingsRate: number;
    irregularIncomeShare: number;
  };
  volatilityIndex: number;
  monthlySummaries: MonthlySummary[];
  spendingBreakdown: SpendingBreakdownItem[];
  riskAlerts: RiskAlert[];
  reminders: Reminder[];
  insights: Insight[];
  projections: Projection[];
  dataCoverage: {
    connectedStreams: number;
    disconnectedStreams: number;
    freshnessDays: number;
  };
}
