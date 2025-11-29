from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from .routers import coach, dashboard, ingest, budget, categorize

app = FastAPI(title="MoneyFlow AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok"}

app.include_router(coach.router, prefix="/ai", tags=["ai"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(ingest.router, prefix="/ingest", tags=["ingest"])
app.include_router(budget.router, prefix="/budgets", tags=["budgets"])
app.include_router(categorize.router, prefix="/categorize", tags=["categorize"])
from .routers import transactions
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
