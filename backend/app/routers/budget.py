from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class BudgetEnvelope(BaseModel):
    category: str
    amount: float
    volatility_buffer: float

class BudgetPlan(BaseModel):
    envelopes: list[BudgetEnvelope]
    emergency_percent: float

@router.get("/", response_model=BudgetPlan)
async def get_budget():
    return BudgetPlan(
        envelopes=[
            BudgetEnvelope(category="essentials", amount=32000, volatility_buffer=0.15),
            BudgetEnvelope(category="discretionary", amount=12000, volatility_buffer=0.05),
            BudgetEnvelope(category="goals", amount=8000, volatility_buffer=0.1),
        ],
        emergency_percent=0.2,
    )

@router.post("/replan", response_model=BudgetPlan)
async def replan_budget():
    # TODO: compute based on lowest projected income month
    return await get_budget()
