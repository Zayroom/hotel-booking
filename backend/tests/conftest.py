import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import User, RoomType, Room, Service
from app.core.security import hash_password

SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture()
def seed(db):
    admin = User(email="admin@test.local", password_hash=hash_password("admin123"), full_name="Admin", role="admin")
    user = User(email="user@test.local", password_hash=hash_password("user123"), full_name="User", role="user")
    rt = RoomType(name="Standard", description="", base_price=600, capacity=2)
    db.add_all([admin, user, rt])
    db.commit()
    room = Room(room_type_id=rt.id, number="101", floor=1, status="free")
    svc = Service(name="Завтрак", price=100)
    db.add_all([room, svc])
    db.commit()
    db.refresh(room)
    db.refresh(svc)
    return {"admin": admin, "user": user, "room": room, "service": svc}