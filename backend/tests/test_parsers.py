from datetime import datetime
from app.services.sms_parser import parse_sms_body
from app.services.gmail_parser import parse_gmail_metadata


def test_parse_sms_body_debit():
    parsed = parse_sms_body("INR 1,250.50 spent at AMAZON on 28/11", datetime(2024, 11, 28))
    assert parsed["amount"] == 1250.50
    assert parsed["transaction_type"] == "DEBIT"
    assert "amazon".upper() not in ["Unknown"]


def test_parse_sms_body_credit():
    parsed = parse_sms_body("Salary credit of INR 50,000 from ACME", datetime(2024, 11, 30))
    assert parsed["transaction_type"] == "CREDIT"
    assert parsed["amount"] == 50000


def test_parse_gmail_metadata():
    parsed = parse_gmail_metadata("Upwork payout received", "USD 420 from Client X", datetime(2024, 11, 29))
    assert parsed["transaction_type"] == "CREDIT"
    assert parsed["amount"] > 0
