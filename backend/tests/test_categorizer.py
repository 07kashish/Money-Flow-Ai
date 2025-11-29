from app.services.categorizer import predict_category


def test_predict_category_matches_keywords():
    assert predict_category("Swiggy Bangalore") == "Food"
    assert predict_category("Uber trip") == "Travel"
    assert predict_category("Amazon order") == "Shopping"


def test_predict_category_fallback():
    assert predict_category("UnknownMerchant") == "Misc"
