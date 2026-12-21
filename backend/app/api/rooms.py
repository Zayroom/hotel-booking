from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Room
from app.schemas import RoomOut, RoomIn
from app.core.deps import get_current_user, require_admin
from app.config import settings

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.get("", response_model=list[RoomOut])
def list_rooms(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    minPrice: float = Query(settings.FILTER_MIN),
    maxPrice: float = Query(settings.FILTER_MAX),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Room).join(Room.room_type).filter(
        Room.room_type.has(),
    )
    from app.models import RoomType
    q = db.query(Room).join(RoomType).filter(
        RoomType.base_price >= minPrice,
        RoomType.base_price <= maxPrice,
    )
    return q.offset((page - 1) * size).limit(size).all()


@router.get("/{room_id}", response_model=RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(404, "Room not found")
    return room


@router.post("", response_model=RoomOut)
def create_room(payload: RoomIn, db: Session = Depends(get_db), _=Depends(require_admin)):
    room = Room(**payload.model_dump())
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.put("/{room_id}", response_model=RoomOut)
def update_room(room_id: int, payload: RoomIn, db: Session = Depends(get_db), _=Depends(require_admin)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(404, "Room not found")
    for k, v in payload.model_dump().items():
        setattr(room, k, v)
    db.commit()
    db.refresh(room)
    return room


@router.delete("/{room_id}")
def delete_room(room_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(404, "Room not found")
    db.delete(room)
    db.commit()
    return {"deleted": room_id}
