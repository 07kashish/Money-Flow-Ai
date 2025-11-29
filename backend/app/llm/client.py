import json
import os
import httpx


SYSTEM_PROMPT = """You are MoneyFlow AI, an educational financial coach for users with irregular or mixed incomes.
- Always avoid regulated investment advice or guarantees.
- Tone: supportive, proactive, concise.
- Respond strictly as JSON with keys: insight, impact, action, ask.
"""


def _build_user_prompt(stability_score: float, forecast_next_income: float, next_expected_date: str | None, risks: list[dict]) -> str:
    risk_lines = "\n".join([f"- {r.get('label')} ({r.get('severity')})" for r in risks]) or "No risks flagged."
    return f"""Context:
Stability Score: {stability_score}
Next income forecast: {forecast_next_income}
Next expected date: {next_expected_date}
Risks:
{risk_lines}

Return JSON only:
{{
  "insight": "...",
  "impact": "...",
  "action": "...",
  "ask": "..."
}}
"""


async def call_llm(stability_score: float, forecast_next_income: float, next_expected_date: str | None, risks: list[dict]) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY for LLM coach.")
    
    prompt = _build_user_prompt(stability_score, forecast_next_income, next_expected_date, risks)
    
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    body = {
        "model": "gpt-4o-mini", # or gpt-3.5-turbo
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.3,
        "max_tokens": 256,
        "response_format": { "type": "json_object" }
    }

    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.post(url, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()
        content = data['choices'][0]['message']['content']

    try:
        parsed = json.loads(content)
        return parsed
    except Exception:
        # fallback to wrap raw text
        return {"insight": content or "Coach unavailable", "impact": "", "action": "", "ask": "", "raw": content}


def _build_health_check_prompt(income: float, expenses: float, top_categories: list[str]) -> str:
    return f"""Context:
Monthly Income: {income}
Monthly Expenses: {expenses}
Top Spending Categories: {', '.join(top_categories)}

Return JSON only:
{{
  "saving_tip": "Specific advice to reduce spending in top categories...",
  "investment_tip": "General suggestion on how to allocate savings (e.g., 50/30/20 rule or low-risk funds)...",
  "earnings_tip": "Insight on income vs expenses ratio..."
}}
"""

async def call_health_check_llm(income: float, expenses: float, top_categories: list[str]) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY for LLM coach.")

    prompt = _build_health_check_prompt(income, expenses, top_categories)
    
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    body = {
        "model": "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.4,
        "max_tokens": 300,
        "response_format": { "type": "json_object" }
    }

    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.post(url, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()
        content = data['choices'][0]['message']['content']

    try:
        parsed = json.loads(content)
        return parsed
    except Exception:
        return {
            "saving_tip": "Focus on tracking your daily expenses to identify leaks.",
            "investment_tip": "Consider building an emergency fund before investing.",
            "earnings_tip": "Ensure your income covers your essential needs.",
            "raw": content
        }


def _build_pdf_parse_prompt(text_chunk: str) -> str:
    return f"""Context:
The following text is extracted from a bank statement PDF.
Extract all financial transactions found in the text.
Ignore headers, footers, and irrelevant text.

Text:
{text_chunk[:10000]} 

Return JSON only:
{{
  "transactions": [
    {{
      "date": "YYYY-MM-DD",
      "amount": 123.45,
      "merchant": "Merchant Name",
      "type": "expense" | "income",
      "category": "Food" | "Transport" | "Shopping" | "Bills" | "Other"
    }}
  ]
}}
"""

async def parse_pdf_transaction_text(text: str) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY for LLM coach.")

    prompt = _build_pdf_parse_prompt(text)
    
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    body = {
        "model": "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": "You are a precise financial data extractor."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.0,
        "response_format": { "type": "json_object" }
    }

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(url, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()
        content = data['choices'][0]['message']['content']

    try:
        parsed = json.loads(content)
        return parsed
    except Exception:
        return {"transactions": []}
