import random
from datetime import date, timedelta
from app.database import SessionLocal
from app.models import User, RoomType, Room, Service, Booking
from app.core.security import hash_password
from app.core.discounts import apply_discount

random.seed(11)

db = SessionLocal()

if db.query(User).count() == 0:
    admin = User(
        email="admin@hotel.local",
        password_hash=hash_password("admin123"),
        full_name="Администратор",
        role="admin",
    )
    user = User(
        email="user@hotel.local",
        password_hash=hash_password("user123"),
        full_name="Гость Тестовый",
        role="user",
    )
    db.add_all([admin, user])
    db.commit()

if db.query(RoomType).count() == 0:
    types = [
        RoomType(name="Standard", description="Стандартный номер", base_price=550, capacity=2),
        RoomType(name="Superior", description="Улучшенный номер", base_price=750, capacity=2),
        RoomType(name="Family", description="Семейный номер", base_price=1100, capacity=4),
        RoomType(name="Suite", description="Люкс", base_price=1500, capacity=3),
        RoomType(name="President", description="Президентский люкс", base_price=2500, capacity=4),
    ]
    db.add_all(types)
    db.commit()

if db.query(Room).count() == 0:
    types = db.query(RoomType).all()
    rooms = []
    for i in range(1, 21):
        t = types[(i - 1) % len(types)]
        rooms.append(Room(room_type_id=t.id, number=f"{100 + i}", floor=(i - 1) // 5 + 1))
    db.add_all(rooms)
    db.commit()

if db.query(Service).count() == 0:
    services = [
        Service(name="Завтрак", price=100),
        Service(name="Трансфер из аэропорта", price=250),
        Service(name="Спа-доступ", price=300),
        Service(name="Поздний выезд", price=150),
        Service(name="Уборка премиум", price=120),
        Service(name="Парковка", price=90),
        Service(name="Экскурсия", price=400),
        Service(name="Банкетный зал", price=600),
    ]
    db.add_all(services)
    db.commit()

# 110 броней = 11 * 10
if db.query(Booking).count() == 0:
    user = db.query(User).filter(User.role == "user").first()
    rooms = db.query(Room).all()
    for i in range(110):
        room = random.choice(rooms)
        nights = random.randint(1, 5)
        check_in = date.today() - timedelta(days=random.randint(0, 11))
        check_out = check_in + timedelta(days=nights)
        subtotal = round(room.room_type.base_price * nights, 2)
        percent, amount, total = apply_discount(subtotal)
        b = Booking(
            user_id=user.id,
            room_id=room.id,
            check_in=check_in.isoformat(),
            check_out=check_out.isoformat(),
            guests_count=random.randint(1, room.room_type.capacity),
            subtotal=subtotal,
            discount_percent=percent,
            discount_amount=amount,
            total_price=total,
            status=random.choice(["new", "confirmed", "paid", "cancelled"]),
        )
        db.add(b)
    db.commit()

print("Seed done: 110 bookings, users, rooms, services")
db.close()
