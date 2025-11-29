from datetime import datetime, timedelta
from typing import List, Dict
import numpy as np
import pandas as pd

def _volatility_band(mean_income: float, std_income: float) -> str:
  if mean_income == 0:
    return "UNKNOWN"
  ratio = std_income / mean_income
  if ratio < 0.25:
    return "LOW"
  if ratio < 0.6:
    return "MEDIUM"
  return "HIGH"


def _forecast_next_income(income_df: pd.DataFrame) -> Dict:
  """Simple regression on income amounts over time with gap-based next date estimation."""
  if income_df.empty:
    return {"amount": 0, "date": None}

  income_df = income_df.sort_values("occurred_at")
  # Estimate cadence
  gaps = income_df["occurred_at"].diff().dropna()
  avg_gap_days = gaps.mean().days if not gaps.empty else 30
  last_date = income_df["occurred_at"].iloc[-1]
  next_date = last_date + timedelta(days=max(7, int(avg_gap_days)))

  # Linear regression on ordinal date vs amount
  ordinals = income_df["occurred_at"].map(datetime.toordinal).to_numpy()
  amounts = income_df["amount"].to_numpy()
  if len(ordinals) >= 2:
    coeffs = np.polyfit(ordinals, amounts, 1)
    next_amount = np.polyval(coeffs, next_date.toordinal())
  else:
    next_amount = amounts.mean()

  return {"amount": float(max(next_amount, 0)), "date": next_date.date().isoformat()}


def compute_volatility(transactions: List[Dict]) -> Dict:
  """
  Compute mean income, stddev, stability score, volatility index, and forecast next income.
  transactions: list of dicts with keys: amount, transaction_type, occurred_at (datetime or str)
  """
  if not transactions:
    return {
      "mean_income": 0,
      "stability_score": 0,
      "volatility_index": "UNKNOWN",
      "forecast_next_income": 0,
      "next_expected_date": None,
    }

  df = pd.DataFrame(transactions)
  df["occurred_at"] = pd.to_datetime(df["occurred_at"])
  income_df = df[df["transaction_type"].str.upper() == "CREDIT"]

  if income_df.empty:
    return {
      "mean_income": 0,
      "stability_score": 0,
      "volatility_index": "UNKNOWN",
      "forecast_next_income": 0,
      "next_expected_date": None,
    }

  # Monthly sums
  income_df["month"] = income_df["occurred_at"].dt.to_period("M")
  monthly_income = income_df.groupby("month")["amount"].sum()
  mean_income = monthly_income.mean() if not monthly_income.empty else 0
  std_income = monthly_income.std() if len(monthly_income) > 1 else 0

  stability_score = max(0.0, 1 - (std_income / mean_income)) if mean_income else 0.0
  volatility_index = _volatility_band(mean_income, std_income)
  forecast = _forecast_next_income(income_df)

  return {
    "mean_income": float(mean_income),
    "stability_score": round(float(stability_score), 2),
    "volatility_index": volatility_index,
    "forecast_next_income": float(forecast["amount"]),
    "next_expected_date": forecast["date"],
  }
