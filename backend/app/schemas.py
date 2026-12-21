from datetime import datetime
from pydantic import BaseModel, computed_field
from typing import Optional


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_blocked: bool


class RegisterIn(BaseModel):
    email: str
    password: str
    full_name: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str


class RoomOut(BaseModel):
    id: int
    room_type_id: int
    number: str
    floor: int
    status: str
    room_type_name: str = ""
    base_price: float = 0.0
    capacity: int = 2

    class Config:
        from_attributes = True


class RoomIn(BaseModel):
    room_type_id: int
    number: str
    floor: int = 1
    status: str = "free"


class ServiceOut(BaseModel):
    id: int
    name: str
    price: float

    class Config:
        from_attributes = True


class ServiceIn(BaseModel):
    name: str
    price: float


class BookingServiceIn(BaseModel):
    service_id: int
    quantity: int = 1


class BookingIn(BaseModel):
    room_id: int
    check_in: str
    check_out: str
    guests_count: int = 1
    services: list[BookingServiceIn] = []


class BookingUpdateIn(BaseModel):
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    guests_count: Optional[int] = None
    status: Optional[str] = None


class BookingOut(BaseModel):
    id: int
    user_id: int
    room_id: int
    check_in: str
    check_out: str
    guests_count: int
    subtotal: float
    discount_percent: int
    discount_amount: float
    total_price: float
    status: str
    created_at: datetime
    room_number: str = ""
    room_type_name: str = ""
    user_email: str = ""

    class Config:
        from_attributes = True
