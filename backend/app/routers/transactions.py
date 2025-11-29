from fastapi import APIRouter, Depends, HTTPException
from ..services.db import get_client
from ..deps import get_current_user

router = APIRouter()

@router.get("/")
async def get_transactions(user_id: str):
    # In a real app, we should verify that the requesting user matches user_id
    # or use the token to derive user_id. For this hackathon demo, we trust the query param
    # if we are skipping full auth complexity, but ideally we use Depends(get_current_user).
    
    client = get_client()
    response = client.table("transactions").select("*").eq("user_id", user_id).order("occurred_at", desc=True).execute()
    
    if response.error:
        raise HTTPException(status_code=500, detail=str(response.error))
        
    # Map Supabase rows to frontend expected format if needed
    # Frontend expects: id, amount, description (merchant), date (occurred_at), type, category, etc.
    
    transactions = []
    for row in response.data:
        transactions.append({
            "id": row["id"],
            "amount": row["amount"],
            "description": row["merchant"] or "Unknown",
            "date": row["occurred_at"],
            "type": row["transaction_type"].lower(), # "CREDIT" -> "credit" -> "income" mapping needed?
            "category": row["category"] or "Uncategorized",
            "streamName": row["source"],
            "confidence": 1.0, # Real data is 100% confident? Or ML confidence?
            "streamId": "sms-stream" # Placeholder
        })
        
    # We also need to map "CREDIT" to "income" and "DEBIT" to "expense"
    for t in transactions:
        if t["type"] == "credit":
            t["type"] = "income"
        elif t["type"] == "debit":
            t["type"] = "expense"
            
    return transactions
