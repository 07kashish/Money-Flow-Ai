import re
import uuid
from datetime import datetime
from typing import List, Dict
from .db import get_client


def parse_sms_body(body: str, received_at: datetime | None = None) -> Dict:
  """Extract amount, merchant, transaction_type from an SMS body."""
  if received_at is None:
    received_at = datetime.utcnow()

  amount_match = re.search(r"(?:inr|rs\.?)\s*([\d,]+\.?\d*)", body, re.IGNORECASE)
  amount = float(amount_match.group(1).replace(",", "")) if amount_match else 0

  merchant_match = re.search(r"(?:at|by)\s+([A-Za-z][A-Za-z0-9 &.\-]{2,})", body, re.IGNORECASE)
  merchant = merchant_match.group(1).strip(" .") if merchant_match else "Unknown"

  lower = body.lower()
  if any(word in lower for word in ["credit", "received", "payout", "salary", "deposit"]):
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


def save_sms_transactions(
    user_id: str,
    messages: List[Dict],
    supabase_client=None,
) -> List[str]:
  """
  Persist parsed SMS transactions into the transactions table.

  Each message dict should include:
    - amount (numeric)
    - merchant (str)
    - timestamp (datetime or ISO str)
    - transaction_type ("CREDIT" | "DEBIT")
    - category (optional)
    - raw body (optional) for parsing fallback
  """
  client = supabase_client or get_client()
  rows = []
  for msg in messages:
    if "amount" not in msg or "merchant" not in msg:
      parsed = parse_sms_body(msg.get("body", ""), msg.get("timestamp"))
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
      "source": "SMS",
      "raw_payload": msg,
    }
    rows.append(row)

  if not rows:
    return []

  response = client.table("transactions").insert(rows).execute()
  if response.error:
    raise RuntimeError(f"Failed to insert SMS transactions: {response.error}")
  return [r["id"] for r in response.data]
