from app.config import settings


def apply_discount(subtotal: float) -> tuple[int, float, float]:
    """
    Возвращает (discount_percent, discount_amount, total_price).
    Скидка 11% применяется, если subtotal > 1100 (K=11).
    """
    subtotal = round(float(subtotal), 2)
    if subtotal > settings.DISCOUNT_THRESHOLD:
        percent = settings.DISCOUNT_PERCENT
        amount = round(subtotal * percent / 100, 2)
    else:
        percent = 0
        amount = 0.0
    total = round(subtotal - amount, 2)
    return percent, amount, total
