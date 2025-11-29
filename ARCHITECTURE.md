# MoneyFlow AI — Adaptive Financial Coaching (RN + FastAPI + Supabase)

This doc maps the requested production foundations into concrete modules across React Native, FastAPI, and Supabase. It is intentionally modular so features can be toggled per plan (freemium vs premium) and per integration consent.

## Frontend (React Native / Expo)
- State: Zustand (feature flags, auth session, plan, country, income profile, data hydration).
- Styling: NativeWind or styled-components; icons: Phosphor.
- Navigation: Onboarding → Dashboard → Budgets/Goals → Transactions → AI Coach → Settings/Permissions.
- Permissions: explicit runtime prompts before SMS read; Gmail OAuth consent flow; toggle switches in Settings.
- Feature flags: pulled from Supabase `feature_flags` table or Edge Function; cached locally.

### Key screens (to implement under `src/screens/`)
- `Onboarding`: detect country (locale/IP), ask primary/secondary income sources, set currency; opt-in for SMS/Gmail.
- `Dashboard`: Stability Score (from volatility engine), upcoming risk warnings, weekly snapshot.
- `Cashflow`: historic + predicted graph (volatility bands).
- `BudgetsGoals`: envelopes by category with lowest-income-month baseline; goal automation rules.
- `Transactions`: feed (SMS/Gmail/manual), categorization confidence, feedback buttons.
- `Coach`: chat UI backed by `/ai/coach`.
- `Settings`: integration toggles, data export/delete, plan upgrade.

### Integrations (mobile)
- SMS ingestion: Android permission; send parsed messages to `supabase functions invoke sms_parser`.
- Gmail parsing: OAuth, fetch new threads, send payload to `gmail_parser`.
- Optional banking: design adapter interface `BankSourceAdapter` to plug future APIs.

## Backend (FastAPI) — `backend/`
- Auth: Supabase Auth (recommended) or Firebase Auth; verify JWT on every request.
- Services (modular):
  - `income_volatility`: Stability Score, forecast, confidence bands.
  - `behavioral_budget`: lowest-income-month baseline envelopes, emergency fund %, category allocations.
  - `risk_intel`: overspend early warning, bill delay prediction, income dip/spike detection.
  - `categorization`: merchant→category ML with feedback endpoint.
  - `recommendation`: micro-insurance nudges, emergency fund milestones, tax/education (non-advisory wording).
  - `agent_coach`: weekly snapshot + `/ai/coach` response mapping to `{ insight, impact, action, ask }`.
- API surface (examples):
  - `POST /ingest/sms`, `POST /ingest/gmail` (webhooks/edge functions call these).
  - `GET /dashboard/stability`, `GET /dashboard/risks`, `GET /budgets`, `POST /budgets/replan`.
  - `POST /ai/coach` (LLM call), `POST /categorize/feedback`.

## Supabase (Postgres + Edge Functions)
- Tables: `users`, `income_streams`, `transactions`, `goals`, `notifications`, `risk_events`, `feature_flags`.
- Edge Functions: `sms_parser()`, `gmail_parser()`, `categorize_transaction()`, `predict_cashflow()`.
- RLS: enable on all tables; policies by user_id and service role for functions.
- Storage: optional receipts/bill PDFs; access-scoped per user.

```mermaid
flowchart LR
  Mobile[React Native App] -->|Auth JWT| API[FastAPI]
  Mobile -->|SMS/Gmail payload| API
  API -->|CRUD| Supabase[(Postgres)]
  API -->|LLM prompt| Gemini[Gemini API]
  Edge[Supabase Edge Functions] -->|parse/categorize| Supabase
  Supabase -->|RLS| API
  API -->|Stability/Risks JSON| Mobile
```

## AI/ML
- Volatility analyzer: compute Stability Score = 1 - (stddev/mean) bounded, plus forecast via simple Holt-Winters starter.
- Behavioral budgeting: min projected income month sets envelope cap; emergency % scales with volatility.
- Categorization: TF-IDF/fastText baseline with feedback to retrain; fallback keyword rules.
- LLM coach: Gemini/OpenAI; guardrail prompt enforces educational tone, no financial advice guarantees.

## Compliance & Safety
- Consent-first for every data source; feature toggle per integration.
- Data minimization; PII tokenization where possible.
- GDPR/RBI alignment: data export/delete endpoints; audit logging to `notifications`/`risk_events`.

## Delivery Checklist
- Backend scaffold (FastAPI) with routers, services, and `/ai/coach`.
- Supabase schema + RLS policies.
- RN navigation + state skeleton + integration stubs (SMS/Gmail).
- Docs: this architecture + backend README + schema SQL.
