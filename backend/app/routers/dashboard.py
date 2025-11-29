from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..services.db import get_client
from ..services.income_volatility import compute_volatility
from ..deps import get_current_user

router = APIRouter()

class DashboardResponse(BaseModel):
    stability_score: float
    volatility_index: str
    mean_income: float
    forecast_next_income: float
    next_expected_date: str | None
    risks: list[dict]

def _fetch_user_transactions(user_id: str):
    client = get_client()
    response = (
        client.table("transactions")
        .select("id, amount, transaction_type, occurred_at, merchant, category")
        .eq("user_id", user_id)
        .execute()
    )
    if response.error:
        raise RuntimeError(f"Failed to fetch transactions: {response.error}")
    return response.data or []

def _derive_risks(volatility_index: str, stability_score: float):
    risks = []
    if volatility_index == "HIGH":
        risks.append({"id": "income-volatility", "label": "Income volatility high", "severity": "high"})
    if stability_score < 0.5:
        risks.append({"id": "low-stability", "label": "Low stability score", "severity": "medium"})
    return risks

@router.get("/", response_model=DashboardResponse)
async def get_dashboard(user_id: str = Depends(get_current_user)):
    """
    Dashboard data computed from user's transactions.
    Auth: supply Authorization Bearer <user_jwt_or_id> (dev fallback: X-User-Id).
    """
    txs = _fetch_user_transactions(user_id)
    vol = compute_volatility(txs)
    risks = _derive_risks(vol["volatility_index"], vol["stability_score"])

    return DashboardResponse(
        stability_score=vol["stability_score"],
        volatility_index=vol["volatility_index"],
        mean_income=vol["mean_income"],
        forecast_next_income=vol["forecast_next_income"],
        next_expected_date=vol["next_expected_date"],
        risks=risks,
    )
