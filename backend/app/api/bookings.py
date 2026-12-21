from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Booking, Room, Service, BookingService, User
from app.schemas import BookingIn, BookingOut, BookingUpdateIn
from app.core.deps import get_current_user, require_admin
from app.core.discounts import apply_discount
from app.config import settings

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def _nights(check_in: str, check_out: str) -> int:
    try:
        d1 = datetime.strptime(check_in, "%Y-%m-%d").date()
        d2 = datetime.strptime(check_out, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(400, "Dates must be YYYY-MM-DD")
    if d2 <= d1:
        raise HTTPException(400, "check_out must be after check_in")
    return (d2 - d1).days


@router.get("", response_model=list[BookingOut])
def list_bookings(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    minTotal: float = Query(settings.FILTER_MIN),
    maxTotal: float = Query(settings.FILTER_MAX),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Booking).filter(
        Booking.total_price >= minTotal,
        Booking.total_price <= maxTotal,
    )
    if user.role != "admin":
        q = q.filter(Booking.user_id == user.id)
    return q.order_by(Booking.id.desc()).offset((page - 1) * size).limit(size).all()


@router.get("/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Booking not found")
    if user.role != "admin" and b.user_id != user.id:
        raise HTTPException(403, "Access denied")
    return b


@router.post("", response_model=BookingOut)
def create_booking(payload: BookingIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    room = db.get(Room, payload.room_id)
    if not room:
        raise HTTPException(404, "Room not found")
    nights = _nights(payload.check_in, payload.check_out)
    subtotal = nights * room.room_type.base_price
    for item in payload.services:
        svc = db.get(Service, item.service_id)
        if not svc:
            raise HTTPException(404, f"Service {item.service_id} not found")
        subtotal += svc.price * item.quantity
    subtotal = round(subtotal, 2)
    percent, amount, total = apply_discount(subtotal)

    booking = Booking(
        user_id=user.id,
        room_id=room.id,
        check_in=payload.check_in,
        check_out=payload.check_out,
        guests_count=payload.guests_count,
        subtotal=subtotal,
        discount_percent=percent,
        discount_amount=amount,
        total_price=total,
        status="new",
    )
    db.add(booking)
    db.flush()
    for item in payload.services:
        svc = db.get(Service, item.service_id)
        db.add(BookingService(
            booking_id=booking.id,
            service_id=svc.id,
            quantity=item.quantity,
            price_at_booking=svc.price,
        ))
    db.commit()
    db.refresh(booking)
    return booking


@router.put("/{booking_id}", response_model=BookingOut)
def update_booking(booking_id: int, payload: BookingUpdateIn, db: Session = Depends(get_db), _=Depends(require_admin)):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Booking not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(b, k, v)
    if b.check_in and b.check_out:
        nights = _nights(b.check_in, b.check_out)
        subtotal = nights * b.room.room_type.base_price
        for bs in b.booking_services:
            subtotal += bs.price_at_booking * bs.quantity
        subtotal = round(subtotal, 2)
        percent, amount, total = apply_discount(subtotal)
        b.subtotal = subtotal
        b.discount_percent = percent
        b.discount_amount = amount
        b.total_price = total
    db.commit()
    db.refresh(b)
    return b


@router.delete("/{booking_id}")
def delete_booking(booking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Booking not found")
    if user.role != "admin" and b.user_id != user.id:
        raise HTTPException(403, "Access denied")
    db.delete(b)
    db.commit()
    return {"deleted": booking_id}


@router.patch("/{booking_id}/status", response_model=BookingOut)
def set_status(booking_id: int, status: str, db: Session = Depends(get_db), _=Depends(require_admin)):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Booking not found")
    b.status = status
    db.commit()
    db.refresh(b)
    return b


@router.post("/{booking_id}/apply-discount", response_model=BookingOut)
def apply_discount_endpoint(booking_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Booking not found")
    percent, amount, total = apply_discount(b.subtotal)
    b.discount_percent = percent
    b.discount_amount = amount
    b.total_price = total
    db.commit()
    db.refresh(b)
    return b
