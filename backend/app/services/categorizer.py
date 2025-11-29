from typing import Optional
from .db import get_client

# Simple keyword mapping; extend with ML later.
KEYWORD_MAP = {
  "swiggy": "Food",
  "zomato": "Food",
  "ubereats": "Food",
  "dominos": "Food",
  "kfc": "Food",
  "uber": "Travel",
  "ola": "Travel",
  "blinkit": "Groceries",
  "bigbasket": "Groceries",
  "amazon": "Shopping",
  "flipkart": "Shopping",
  "myntra": "Shopping",
  "ajio": "Shopping",
  "electricity": "Bills",
  "power": "Bills",
  "wifi": "Bills",
  "internet": "Bills",
  "salary": "Salary",
  "payout": "Business Income",
  "upwork": "Business Income",
  "fiverr": "Business Income",
  "stripe": "Business Income",
}

def predict_category(merchant: str) -> str:
  if not merchant:
    return "Misc"
  m = merchant.lower()
  for key, cat in KEYWORD_MAP.items():
    if key in m:
      return cat
  return "Misc"


def categorize_and_update(tx_id: str, merchant: str, supabase_client=None) -> str:
  """Predict category and update the transaction row."""
  category = predict_category(merchant)
  client = supabase_client or get_client()
  response = client.table("transactions").update({"category": category}).eq("id", tx_id).execute()
  if response.error:
    raise RuntimeError(f"Failed to update category for tx {tx_id}: {response.error}")
  return category
