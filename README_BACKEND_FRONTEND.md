# MoneyFlow AI Implementation Guide

This repository contains the React Native app plus blueprints for the FastAPI backend and Supabase schema to deliver the requested universal adaptive financial coach.

## Frontend (React Native / Expo)
- Navigation: Landing → Onboarding → Dashboard → Cashflow → Budgets/Goals → Transactions → AI Coach → Settings.
- State: Zustand (`src/state/featureStore.ts`); add additional stores for auth/session.
- Styling: choose NativeWind or styled-components; icons: Phosphor.
- Screens to build next:
  - Onboarding: detect country (device locale/IP), ask income type (salaried/gig/mixed), set currency; request SMS/Gmail consent toggles.
  - Dashboard: Stability Score (from backend), risk warnings, weekly snapshot.
  - Cashflow: historic + predicted chart, volatility band.
  - Budgets/Goals: envelopes from backend `/budgets`, goal automation.
  - Transactions: feed with categorization confidence, feedback button (POST /categorize/feedback).
  - Coach: chat UI backed by `/ai/coach` returning `{ insight, impact, action, ask }`.
  - Settings: integration toggles, export/delete data, plan upgrade.
- Integrations:
  - SMS: see `src/integrations/smsSample.ts` for permission + sample; wire to Supabase Edge `sms_parser`.
  - Gmail: see `src/integrations/gmailSample.ts`; implement OAuth via expo-auth-session or native module.
- Feature flags: fetch from Supabase `feature_flags` table; store in Zustand.
- Supabase client: use `src/lib/supabaseClient.ts` (reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` from `app.config.js` extras).

## Backend (FastAPI) — see `backend/`
- Services: income_volatility, behavioral_budget, risk_intel, categorization, recommendation, agent_coach.
- Endpoints (examples):
  - `POST /ai/coach` -> `{ insight, impact, action, ask, stability_score, forecast_next_income, next_expected_date }`
  - `GET /dashboard` -> Stability Score, volatility index, forecast, risks
  - `GET /budgets`, `POST /budgets/replan`
  - `POST /ingest/sms`, `POST /ingest/gmail` (parses + inserts + categorizes)
  - `POST /categorize/feedback`
- Auth: Supabase Auth JWT validation on all routes except health.

## Supabase
- Schema in `supabase/schema.sql` (users, income_streams, transactions, goals, notifications, risk_events, feature_flags).
- Enable RLS on all tables; owner policies included as a starter.
- Edge Functions to host:
  - `sms_parser` (parse SMS, insert to transactions)
  - `gmail_parser` (parse emails, insert to transactions)
  - `categorize_transaction` (call ML model, update category/confidence)
  - `predict_cashflow` (forecast, write stability score to notifications/risk_events)

## AI/ML
- Start with:
  - Volatility analyzer: stddev/mean over trailing income; forecast via simple time-series (Holt-Winters) or regression.
  - Behavioral budgeting: set envelopes from lowest projected income month + volatility buffer; emergency % scales with volatility.
  - Categorization: baseline TF-IDF/fastText with feedback loop; fallback rules for merchants.
  - LLM coach: Gemini/OpenAI with safety prompt; never provide guaranteed returns (educational only).

## Plans (freemium)
- Free: basic tracking, forecasting, simple nudges.
- Premium: full volatility engine, automated savings rules, credit/insurance guidance, priority coaching.
- Store flags per plan in `feature_flags`; evaluate in app and backend.

## Next steps to ship V1
1) Stand up Supabase project; apply `supabase/schema.sql`; add Edge Functions.
2) Stand up FastAPI service; connect to Supabase; secure with Auth JWT; implement real logic in `backend/app/services`.
3) In RN app, add auth flow (Supabase Auth UI), onboarding screen, and wire dashboard to backend endpoints.
4) Implement SMS/Gmail permissions and ingestion; pipe to Edge Functions.
5) Add coach screen calling `/ai/coach`; render `{ insight, impact, action, ask }`.
6) Harden security (RLS, token validation, consent toggles) and add analytics/telemetry. 
