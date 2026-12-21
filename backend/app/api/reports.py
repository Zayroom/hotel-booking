from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Booking
from app.core.deps import require_admin
from app.config import settings

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/bookings")
def bookings_report(
    days: int = Query(settings.REPORT_DAYS),
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    q = db.query(Booking).filter(Booking.created_at >= since)
    bookings = q.all()
    revenue = round(sum(b.total_price for b in bookings), 2)
    by_status = {}
    for b in bookings:
        by_status[b.status] = by_status.get(b.status, 0) + 1
    top_rooms = {}
    for b in bookings:
        top_rooms[b.room_id] = top_rooms.get(b.room_id, 0) + 1
    top_rooms_sorted = sorted(top_rooms.items(), key=lambda x: x[1], reverse=True)[:5]
    return {
        "days": days,
        "bookings_count": len(bookings),
        "revenue": revenue,
        "avg_check": round(revenue / len(bookings), 2) if bookings else 0,
        "by_status": by_status,
        "top_rooms": [{"room_id": rid, "count": cnt} for rid, cnt in top_rooms_sorted],
    }
