from app.core.discounts import apply_discount
from app.config import settings


def test_discount_below_threshold():
    p, a, t = apply_discount(1000)
    assert p == 0 and a == 0 and t == 1000


def test_discount_exact_threshold_no_discount():
    p, a, t = apply_discount(1100)
    assert p == 0 and t == 1100


def test_discount_above_threshold():
    p, a, t = apply_discount(1101)
    assert p == 11
    assert a == 121.11
    assert t == 979.89


def test_discount_large():
    p, a, t = apply_discount(5000)
    assert p == 11
    assert a == 550.0
    assert t == 4450.0


def test_k11_constants():
    assert settings.DISCOUNT_PERCENT == 11
    assert settings.DISCOUNT_THRESHOLD == 1100
    assert settings.REPORT_DAYS == 11
    assert settings.FILTER_MIN == 550
    assert settings.FILTER_MAX == 1650


def test_rounding():
    p, a, t = apply_discount(1100.01)
    assert p == 11
    assert round(a + t, 2) == 1100.01