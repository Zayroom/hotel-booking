from fastapi import FastAPI
from app.core.discounts import apply_discount

app = FastAPI(title="Hotel Booking API (K=11)")


@app.get("/api/health")
def health():
    return {"status": "ok", "k": 11}


@app.get("/api/health/discount-example")
def discount_example(subtotal: float = 1000):
    percent, amount, total = apply_discount(subtotal)
    return {
        "subtotal": subtotal,
        "discount_percent": percent,
        "discount_amount": amount,
        "total_price": total,
    }
