from app.services.sms_parser import save_sms_transactions


class FakeClient:
    def __init__(self):
        self.data = []
        self.error = None

    def table(self, _name):
        return self

    def insert(self, rows):
        self.data.extend(rows)
        return self

    def execute(self):
        return self


def test_save_sms_inserts_rows():
    client = FakeClient()
    ids = save_sms_transactions(
        user_id="user-1",
        messages=[{"amount": 1200, "merchant": "AMAZON", "timestamp": "2024-11-28T10:00:00", "transaction_type": "DEBIT"}],
        supabase_client=client,
    )
    assert len(ids) == 1
    assert client.data[0]["merchant"] == "AMAZON"
