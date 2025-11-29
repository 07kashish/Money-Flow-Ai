import { addMonths, differenceInCalendarDays, format, parseISO, subMonths } from "date-fns";
import {
  AnalyticsSnapshot,
  DataStream,
  FinancialGoal,
  FinancialTransaction,
  Insight,
  MonthlySummary,
  Projection,
  Reminder,
  RiskAlert,
  SpendingBreakdownItem,
} from "../types/financial";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatCurrency = (value: number) => currencyFormatter.format(value);

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
});

const getMonthKey = (isoDate: string) => format(parseISO(isoDate), "yyyy-MM");

const ensureMonthSequence = (monthsBack: number) => {
  const months: string[] = [];
  for (let i = monthsBack - 1; i >= 0; i -= 1) {
    const date = subMonths(new Date(), i);
    months.push(format(date, "yyyy-MM"));
  }
  return months;
};

const buildMonthlySummaries = (transactions: FinancialTransaction[]): MonthlySummary[] => {
  const months = ensureMonthSequence(6);
  return months.map((monthKey) => {
    const monthTransactions = transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
    const income = monthTransactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = monthTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const irregularIncome = monthTransactions
      .filter((tx) => tx.type === "income" && (tx.irregular || !tx.recurring))
      .reduce((sum, tx) => sum + tx.amount, 0);
    return {
      month: monthFormatter.format(parseISO(`${monthKey}-01`)),
      income,
      expenses,
      net: income - expenses,
      irregularIncome,
    };
  });
};

const calculateVolatility = (summaries: MonthlySummary[]) => {
  const incomeValues = summaries
    .map((month) => month.income)
    .filter((value) => value > 0);

  if (incomeValues.length < 2) return 0;

  const mean = incomeValues.reduce((sum, value) => sum + value, 0) / incomeValues.length;
  if (mean === 0) return 0;

  const variance =
    incomeValues.reduce((sum, value) => sum + (value - mean) ** 2, 0) / incomeValues.length;
  const stdDev = Math.sqrt(variance);

  return Number((stdDev / mean).toFixed(2));
};

const buildSpendingBreakdown = (
  transactions: FinancialTransaction[],
  summaries: MonthlySummary[],
): SpendingBreakdownItem[] => {
  const latestMonthKey = getMonthKey(new Date().toISOString());
  const previousMonthKey = getMonthKey(subMonths(new Date(), 1).toISOString());

  const currentMonthExpenses = transactions.filter(
    (tx) => tx.type === "expense" && getMonthKey(tx.date) === latestMonthKey,
  );
  const previousMonthExpenses = transactions.filter(
    (tx) => tx.type === "expense" && getMonthKey(tx.date) === previousMonthKey,
  );

  const totalExpenses = currentMonthExpenses.reduce((sum, tx) => sum + tx.amount, 0);
  if (totalExpenses === 0) return [];

  const previousTotals = previousMonthExpenses.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  const breakdown = currentMonthExpenses.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  return Object.entries(breakdown)
    .map(([category, amount]) => {
      const percentage = (amount / totalExpenses) * 100;
      const previousAmount = previousTotals[category] || 0;
      const delta = previousAmount === 0 ? amount : amount - previousAmount;
      const deltaRatio = previousAmount === 0 ? 1 : delta / previousAmount;
      let trend: SpendingBreakdownItem["trend"] = "steady";
      if (deltaRatio > 0.1) trend = "up";
      if (deltaRatio < -0.1) trend = "down";
      return {
        category,
        amount,
        percentage: Number(percentage.toFixed(1)),
        trend,
      };
    })
    .sort((a, b) => b.amount - a.amount);
};

const buildRiskAlerts = (
  summaries: MonthlySummary[],
  volatilityIndex: number,
  goals: FinancialGoal[],
  streams: DataStream[],
): RiskAlert[] => {
  const alerts: RiskAlert[] = [];
  const latestMonth = summaries[summaries.length - 1];
  const previousMonth = summaries[summaries.length - 2];

  if (latestMonth && latestMonth.net < 0) {
    alerts.push({
      id: "cashflow-pressure",
      title: "Cashflow Pressure",
      description:
        "Your latest month ended negative. Track high-variance expenses and hold back discretionary spending until income catches up.",
      severity: "high",
      metric: formatCurrency(latestMonth.net),
      recommendedAction: "Review large expenses and earmark upcoming income to replenish reserves.",
    });
  }

  if (previousMonth && previousMonth.net < 0 && latestMonth && latestMonth.net < 0) {
    alerts.push({
      id: "sustained-deficit",
      title: "Two Consecutive Deficit Months",
      description:
        "Cash outflows have exceeded income for the last two months. Irregular income streams may not be bridging the gap.",
      severity: "high",
      metric: `${formatCurrency(previousMonth.net)} + ${formatCurrency(latestMonth.net)}`,
      recommendedAction:
        "Freeze non-essential spend for 14 days and prioritize high-certainty income collection.",
    });
  }

  if (volatilityIndex >= 0.5) {
    alerts.push({
      id: "income-volatility",
      title: "Highly Volatile Income",
      description:
        "Over 50% variation in monthly income detected. Emergency savings should cover at least 3 lean months.",
      severity: "medium",
      metric: `${Math.round(volatilityIndex * 100)}% volatility`,
      recommendedAction: "Allocate 20% of every volatile payout into a stability reserve wallet.",
    });
  } else if (volatilityIndex >= 0.35) {
    alerts.push({
      id: "moderate-volatility",
      title: "Income Volatility Rising",
      description:
        "Irregular earnings are creating timing gaps. A lean-month playbook is recommended.",
      severity: "medium",
      metric: `${Math.round(volatilityIndex * 100)}% volatility`,
      recommendedAction: "Automate transfers into a buffer fund whenever variable income lands.",
    });
  }

  goals.forEach((goal) => {
    const targetDate = parseISO(goal.deadline);
    const daysToDeadline = differenceInCalendarDays(targetDate, new Date());
    const progress = goal.currentAmount / goal.targetAmount;

    if (daysToDeadline <= 60 && progress < 0.5) {
      alerts.push({
        id: `goal-risk-${goal.id}`,
        title: `Goal at Risk: ${goal.name}`,
        description:
          "Funding pace is behind target and the target date is approaching. Consider scheduling automatic top-ups from stable income streams.",
        severity: "high",
        metric: `${Math.round(progress * 100)}% funded`,
        recommendedAction: "Increase contributions or adjust the deadline to avoid shortfall.",
      });
    }
  });

  streams.forEach((stream) => {
    const severity = stream.status === "error" ? "high" : "medium";
    if (stream.status !== "connected") {
      alerts.push({
        id: `stream-${stream.id}`,
        title: `${stream.name} Not Syncing`,
        description:
          stream.status === "error"
            ? "Authentication failed or the data provider is unavailable."
            : "Reconnect to keep behavioural insights accurate.",
        severity,
        recommendedAction: "Refresh the connection to restore live data.",
      });
    } else if (stream.lastSynced) {
      const days = Math.abs(differenceInCalendarDays(new Date(), parseISO(stream.lastSynced as string)));
      if (days > 7) {
        alerts.push({
          id: `stream-stale-${stream.id}`,
          title: `${stream.name} Data Stale`,
          description: "No new transactions received in the last week.",
          severity: "medium",
          metric: `${days} days since sync`,
          recommendedAction: "Trigger a manual sync so the AI coach learns from the latest activity.",
        });
      }
    }
  });

  return alerts;
};

const buildReminders = (
  goals: FinancialGoal[],
  alerts: RiskAlert[],
  summaries: MonthlySummary[],
  streams: DataStream[],
): Reminder[] => {
  const reminders: Reminder[] = [];
  const latestMonth = summaries[summaries.length - 1];

  if (latestMonth && latestMonth.irregularIncome > 0) {
    reminders.push({
      id: "allocate-irregular-income",
      label: "Split last irregular payout: 50% buffer, 30% goal top-up, 20% discretionary spend.",
      dueDate: format(addMonths(new Date(), 0), "yyyy-MM-dd"),
      category: "cashflow",
      priority: "medium",
    });
  }

  goals.forEach((goal) => {
    const progress = goal.currentAmount / goal.targetAmount;
    if (progress < 0.25) {
      reminders.push({
        id: `goal-topup-${goal.id}`,
        label: `Boost ${goal.name} with an automated weekly transfer.`,
        dueDate: goal.deadline,
        category: "goal",
        priority: goal.priority,
      });
    }
  });

  if (alerts.some((alert) => alert.id.includes("stream"))) {
    reminders.push({
      id: "fix-streams",
      label: "Reconnect broken data streams to maintain personalised coaching accuracy.",
      dueDate: format(addMonths(new Date(), 0), "yyyy-MM-dd"),
      category: "data",
      priority: "high",
    });
  }

  if (latestMonth && latestMonth.expenses > latestMonth.income) {
    reminders.push({
      id: "expense-audit",
      label: "Schedule a 30-minute expense audit for the highest-spend categories.",
      dueDate: format(addMonths(new Date(), 0), "yyyy-MM-dd"),
      category: "habit",
      priority: "high",
    });
  }

  streams
    .filter((stream) => stream.status === "connected" && stream.frequency === "daily")
    .forEach((stream) => {
      reminders.push({
        id: `daily-check-${stream.id}`,
        label: `Confirm today's sync for ${stream.name} to keep cashflow projections live.`,
        dueDate: format(new Date(), "yyyy-MM-dd"),
        category: "data",
        priority: "medium",
      });
    });

  return reminders;
};

const buildInsights = (
  summaries: MonthlySummary[],
  breakdown: SpendingBreakdownItem[],
  volatilityIndex: number,
): Insight[] => {
  const insights: Insight[] = [];
  const latest = summaries[summaries.length - 1];
  const previous = summaries[summaries.length - 2];

  if (latest) {
    const indicator = latest.net >= 0 ? "positive" : "negative";
    insights.push({
      id: "net-trend",
      headline: latest.net >= 0 ? "Positive net cashflow" : "Net cashflow turned negative",
      detail:
        previous && previous.net !== 0
          ? `Month-on-month change: ${formatCurrency(previous.net)} + ${formatCurrency(latest.net)}`
          : `Net position: ${formatCurrency(latest.net)}`,
      indicator,
    });
  }

  if (breakdown[0]) {
    const topCategory = breakdown[0];
    const indicator = topCategory.trend === "down" ? "positive" : topCategory.trend === "up" ? "negative" : "neutral";
    insights.push({
      id: "spending-focus",
      headline: `${topCategory.category} is your largest spend (${topCategory.percentage}% of outflow)`,
      detail:
        topCategory.trend === "up"
          ? "This category is trending upward versus last month."
          : topCategory.trend === "down"
            ? "Spend is cooling down compared to last month. Stay consistent."
            : "Spending is steady month-on-month.",
      indicator,
    });
  }

  insights.push({
    id: "volatility-signal",
    headline: volatilityIndex > 0.35 ? "Income swings detected" : "Income flow is relatively stable",
    detail:
      volatilityIndex > 0.35
        ? "Allocate windfall receipts toward fixed expenses to smoothen cashflow."
        : "Continue leveraging predictable incomes to accelerate goal contributions.",
    indicator: volatilityIndex > 0.35 ? "negative" : "positive",
  });

  return insights;
};

const buildProjections = (summaries: MonthlySummary[]): Projection[] => {
  const relevantSummaries = summaries.slice(-3);
  const averageIncome =
    relevantSummaries.reduce((sum, month) => sum + month.income, 0) /
    (relevantSummaries.length || 1);
  const averageExpenses =
    relevantSummaries.reduce((sum, month) => sum + month.expenses, 0) /
    (relevantSummaries.length || 1);
  const net = averageIncome - averageExpenses;

  return Array.from({ length: 3 }).map((_, index) => {
    const monthDate = addMonths(new Date(), index + 1);
    return {
      month: monthFormatter.format(monthDate),
      income: Math.round(averageIncome),
      expenses: Math.round(averageExpenses * (index === 0 ? 1 : 0.97)),
      net: Math.round(net),
      expectedSavings: Math.round(Math.max(net * 0.6, 0)),
    };
  });
};

export const buildAnalyticsSnapshot = (
  transactions: FinancialTransaction[],
  goals: FinancialGoal[],
  streams: DataStream[],
): AnalyticsSnapshot => {
  const monthlySummaries = buildMonthlySummaries(transactions);
  const volatilityIndex = calculateVolatility(monthlySummaries);
  const spendingBreakdown = buildSpendingBreakdown(transactions, monthlySummaries);
  const riskAlerts = buildRiskAlerts(monthlySummaries, volatilityIndex, goals, streams);
  const reminders = buildReminders(goals, riskAlerts, monthlySummaries, streams);
  const insights = buildInsights(monthlySummaries, spendingBreakdown, volatilityIndex);
  const projections = buildProjections(monthlySummaries);

  const trailing = monthlySummaries[monthlySummaries.length - 1] ?? {
    income: 0,
    expenses: 0,
    net: 0,
    irregularIncome: 0,
  };

  const totalIncome = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const irregularIncome = transactions
    .filter((tx) => tx.type === "income" && (tx.irregular || !tx.recurring))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totals = {
    balance: totalIncome - totalExpenses,
    trailingIncome: trailing.income,
    trailingExpenses: trailing.expenses,
    savingsRate:
      trailing.income > 0 ? Number(((trailing.net / trailing.income) * 100).toFixed(1)) : 0,
    irregularIncomeShare:
      totalIncome > 0 ? Number(((irregularIncome / totalIncome) * 100).toFixed(1)) : 0,
  };

  const freshnessDays = streams
    .filter((stream) => stream.lastSynced)
    .map((stream) =>
      Math.abs(differenceInCalendarDays(new Date(), parseISO(stream.lastSynced as string))),
    );

  return {
    totals,
    volatilityIndex,
    monthlySummaries,
    spendingBreakdown,
    riskAlerts,
    reminders,
    insights,
    projections,
    dataCoverage: {
      connectedStreams: streams.filter((stream) => stream.status === "connected").length,
      disconnectedStreams: streams.filter((stream) => stream.status !== "connected").length,
      freshnessDays: freshnessDays.length
        ? Math.round(freshnessDays.reduce((a, b) => a + b, 0) / freshnessDays.length)
        : 0,
    },
  };
};
