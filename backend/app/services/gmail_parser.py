import re
import uuid
from datetime import datetime
from typing import List, Dict
from .db import get_client


def parse_gmail_metadata(subject: str = "", snippet: str = "", received_at: datetime | None = None) -> Dict:
  """Extract amount, merchant, transaction_type from email subject/snippet."""
  if received_at is None:
    received_at = datetime.utcnow()
  text = f"{subject} {snippet}"
  amount_match = re.search(r"(?:inr|rs\.?|usd|\$)\s*([\d,]+\.?\d*)", text, re.IGNORECASE)
  amount = float(amount_match.group(1).replace(",", "")) if amount_match else 0

  # naive merchant guess: first capitalized token sequence
  merchant_match = re.search(r"\b([A-Z][A-Za-z0-9 &.\-]{2,})", text)
  merchant = merchant_match.group(1).strip(" .") if merchant_match else "Unknown"

  lower = text.lower()
  if any(word in lower for word in ["payout", "paid", "received", "credit", "salary", "deposit"]):
    tx_type = "CREDIT"
  else:
    tx_type = "DEBIT"

  return {
    "amount": amount,
    "merchant": merchant,
    "transaction_type": tx_type,
    "timestamp": received_at,
    "category": None,
  }


def save_gmail_transactions(
    user_id: str,
    messages: List[Dict],
    supabase_client=None,
) -> List[str]:
  """
  Persist parsed Gmail-derived transactions into the transactions table.

  Each message dict should include:
    - amount (numeric)
    - merchant (str)
    - timestamp (datetime or ISO str)
    - transaction_type ("CREDIT" | "DEBIT")
    - category (optional)
    - subject/snippet for parsing fallback
  """
  client = supabase_client or get_client()
  rows = []
  for msg in messages:
    if "amount" not in msg or "merchant" not in msg:
      parsed = parse_gmail_metadata(msg.get("subject", ""), msg.get("snippet", ""), msg.get("timestamp"))
      msg = {**msg, **parsed}
    ts = msg.get("timestamp")
    if isinstance(ts, str):
      ts = datetime.fromisoformat(ts)
    if ts is None:
      ts = datetime.utcnow()
    row = {
      "id": str(uuid.uuid4()),
      "user_id": user_id,
      "occurred_at": ts,
      "amount": msg.get("amount"),
      "transaction_type": msg.get("transaction_type", "DEBIT"),
      "merchant": msg.get("merchant"),
      "category": msg.get("category"),
      "source": "GMAIL",
      "raw_payload": msg,
    }
    rows.append(row)

  if not rows:
    return []

  response = client.table("transactions").insert(rows).execute()
  if response.error:
    raise RuntimeError(f"Failed to insert Gmail transactions: {response.error}")
  return [r["id"] for r in response.data]
