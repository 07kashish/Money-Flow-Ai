from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class FeedbackPayload(BaseModel):
    transaction_id: str
    suggested_category: str
    correct: bool

@router.post("/feedback")
async def feedback(payload: FeedbackPayload):
    # TODO: store feedback for model fine-tuning
    return {"status": "recorded", "transaction_id": payload.transaction_id}
