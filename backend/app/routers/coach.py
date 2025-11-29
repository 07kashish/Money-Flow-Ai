from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..services.income_volatility import compute_volatility
from ..services.db import get_client
from ..llm.client import call_llm
from ..deps import get_current_user

router = APIRouter()

class CoachResponse(BaseModel):
    insight: str
    impact: str
    action: str
    ask: str
    stability_score: float
    forecast_next_income: float
    next_expected_date: str | None
    raw_llm: str | None = None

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

@router.post("/coach", response_model=CoachResponse)
async def coach_endpoint(user_id: str = Depends(get_current_user)):
    """
    Returns AI-ready coaching payload combining volatility + risks.
    Calls OpenAI (or configured LLM) with safety prompt; keep API key server-side only.
    """
    txs = _fetch_user_transactions(user_id)
    vol = compute_volatility(txs)
    risks = _derive_risks(vol["volatility_index"], vol["stability_score"])

    llm_resp = await call_llm(
        stability_score=vol["stability_score"],
        forecast_next_income=vol["forecast_next_income"],
        next_expected_date=vol["next_expected_date"],
        risks=risks,
    )

    insight = llm_resp.get("insight") or llm_resp.get("raw") or "Volatility analysis ready."
    impact = llm_resp.get("impact", "")
    action = llm_resp.get("action", "")
    ask = llm_resp.get("ask", "Want me to tighten discretionary spend until the next payout?")
    raw = llm_resp.get("raw")

    return CoachResponse(
        insight=insight,
        impact=impact or "Volatility influences how tightly we should budget essentials and buffers.",
        action=action or "Apply volatility-aware envelopes and top up emergency fund until stability improves.",
        ask=ask,
        stability_score=vol["stability_score"],
        forecast_next_income=vol["forecast_next_income"],
        next_expected_date=vol["next_expected_date"],
        raw_llm=raw,
    )

class HealthCheckResponse(BaseModel):
    saving_tip: str
    investment_tip: str
    earnings_tip: str

@router.get("/health-check", response_model=HealthCheckResponse)
async def health_check_endpoint(user_id: str = Depends(get_current_user)):
    """
    Analyzes recent transactions to give saving and investment advice.
    """
    from ..llm.client import call_health_check_llm
    
    txs = _fetch_user_transactions(user_id)
    
    # Simple aggregation
    income = sum(t['amount'] for t in txs if t['transaction_type'] == 'income')
    expenses = sum(t['amount'] for t in txs if t['transaction_type'] == 'expense')
    
    # Top categories
    categories = {}
    for t in txs:
        if t['transaction_type'] == 'expense':
            cat = t['category'] or "Uncategorized"
            categories[cat] = categories.get(cat, 0) + t['amount']
    
    top_categories = sorted(categories.keys(), key=lambda k: categories[k], reverse=True)[:3]
    
    llm_resp = await call_health_check_llm(income, expenses, top_categories)
    
    return HealthCheckResponse(
        saving_tip=llm_resp.get("saving_tip", "Track your expenses."),
        investment_tip=llm_resp.get("investment_tip", "Save before you invest."),
        earnings_tip=llm_resp.get("earnings_tip", "Monitor your cash flow.")
    )
