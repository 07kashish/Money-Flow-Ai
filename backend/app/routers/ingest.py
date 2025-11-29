from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..services.sms_parser import save_sms_transactions
from ..services.gmail_parser import save_gmail_transactions
from ..services.categorizer import categorize_and_update
from ..services.db import get_client
from ..deps import get_current_user

router = APIRouter()

class IngestPayload(BaseModel):
    source: str
    messages: list[dict]

def _categorize_all(tx_ids: list[str], merchants: list[str]):
    client = get_client()
    for tx_id, merchant in zip(tx_ids, merchants):
        categorize_and_update(tx_id, merchant, supabase_client=client)

@router.post("/sms")
async def ingest_sms(payload: IngestPayload, user_id: str = Depends(get_current_user)):
    client = get_client()
    tx_ids = save_sms_transactions(user_id=user_id, messages=payload.messages, supabase_client=client)
    merchants = [msg.get("merchant") or msg.get("body", "") for msg in payload.messages]
    _categorize_all(tx_ids, merchants)
    return {"status": "accepted", "count": len(tx_ids)}

@router.post("/gmail")
async def ingest_gmail(payload: IngestPayload, user_id: str = Depends(get_current_user)):
    client = get_client()
    tx_ids = save_gmail_transactions(user_id=user_id, messages=payload.messages, supabase_client=client)
    merchants = [msg.get("merchant") or msg.get("subject", "") for msg in payload.messages]
    _categorize_all(tx_ids, merchants)
    return {"status": "accepted", "count": len(tx_ids)}

from fastapi import UploadFile, File
from ..services.pdf_parser import extract_text_from_pdf
from ..llm.client import parse_pdf_transaction_text

@router.post("/pdf")
async def ingest_pdf(file: UploadFile = File(...), user_id: str = Depends(get_current_user)):
    """
    Uploads a PDF bank statement, extracts text, and uses AI to parse transactions.
    """
    content = await file.read()
    text = extract_text_from_pdf(content)
    
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")
        
    parsed_data = await parse_pdf_transaction_text(text)
    transactions = parsed_data.get("transactions", [])
    
    if not transactions:
        return {"status": "processed", "count": 0, "message": "No transactions found"}
        
    # Save to DB
    client = get_client()
    tx_ids = []
    merchants = []
    
    for tx in transactions:
        data = {
            "user_id": user_id,
            "amount": tx.get("amount"),
            "transaction_type": tx.get("type", "expense"),
            "occurred_at": tx.get("date"),
            "merchant": tx.get("merchant", "Unknown"),
            "category": tx.get("category"),
            "currency": "INR",
            "source": "pdf_upload"
        }
        res = client.table("transactions").insert(data).execute()
        if res.data:
            tx_id = res.data[0]['id']
            tx_ids.append(tx_id)
            merchants.append(data["merchant"])
            
    # Categorize (optional, if LLM didn't do it well, but we trust LLM for now)
    # We can still run the categorizer to be safe or just rely on LLM
    # Let's run categorizer to ensure consistency with other flows if needed, 
    # but LLM usually gives good categories.
    
    return {"status": "success", "count": len(tx_ids), "transactions": transactions}
