from datetime import datetime, timedelta
from app.services.income_volatility import compute_volatility


def test_volatility_with_regular_income():
    now = datetime.utcnow()
    txs = [
        {"amount": 50000, "transaction_type": "CREDIT", "occurred_at": now - timedelta(days=30)},
        {"amount": 51000, "transaction_type": "CREDIT", "occurred_at": now - timedelta(days=60)},
        {"amount": 49500, "transaction_type": "CREDIT", "occurred_at": now - timedelta(days=90)},
    ]
    vol = compute_volatility(txs)
    assert vol["stability_score"] > 0.7
    assert vol["volatility_index"] in {"LOW", "MEDIUM"}
    assert vol["forecast_next_income"] > 0


def test_volatility_with_no_income():
    vol = compute_volatility([])
    assert vol["stability_score"] == 0
    assert vol["volatility_index"] == "UNKNOWN"
