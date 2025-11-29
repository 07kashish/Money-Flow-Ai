Backend scaffold (FastAPI) for MoneyFlow AI. This repo is front-end focused; these files outline the server architecture you should stand up separately.

## Structure
backend/
├─ app/
│  ├─ main.py
│  ├─ deps.py                # auth, db session
│  ├─ schemas/               # pydantic models
│  ├─ services/              # volatility, budgeting, risk, categorization, coach
│  ├─ routers/               # api endpoints
│  └─ llm/                   # coach prompt + client
├─ tests/
└─ requirements.txt

## Key APIs
- POST /ai/coach -> { insight, impact, action, ask } + stability context
- GET /dashboard -> Stability Score + volatility index + forecast + risks
- GET /budgets -> current envelopes
- POST /budgets/replan -> regenerate based on volatility
- POST /ingest/sms -> parse + upsert transactions from sms_parser + categorize
- POST /ingest/gmail -> parse + upsert transactions from gmail_parser + categorize
- POST /categorize/feedback -> user feedback loop for merchant→category

## Auth
- Supabase Auth JWT verification (recommended) via `Authorization: Bearer <token>`.
- Service role key only for Edge Functions calling internal endpoints.

## LLM
- Uses Gemini (`GEMINI_API_KEY`) server-side; responses are JSON with { insight, impact, action, ask }.

## cURL examples (with header-based user mock)
```
curl -H "X-User-Id: user-123" http://localhost:8000/dashboard
curl -H "X-User-Id: user-123" -X POST http://localhost:8000/ai/coach
curl -H "X-User-Id: user-123" -X POST http://localhost:8000/ingest/sms -H "Content-Type: application/json" -d '{"source":"sms","messages":[{"body":"INR 1,200 spent at AMAZON on 2024-11-28","timestamp":"2024-11-28T10:00:00"}]}'
```

## Run (example)
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

## Notes
- Protect all routes with JWT except health. Current deps.py accepts Bearer <user_id> fallback; replace with real Supabase JWT validation.
- Rate limit AI endpoints; add caching for coach responses per user/week.
- Logging to Postgres for audit and safety review.

## Environment
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- GEMINI_API_KEY (for backend LLM coaching)
