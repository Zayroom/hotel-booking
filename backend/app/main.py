from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.api import auth, rooms, services, bookings, reports
import app.models  # noqa: F401

app = FastAPI(title="Hotel Booking API (K=11)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth.router)
app.include_router(rooms.router)
app.include_router(services.router)
app.include_router(bookings.router)
app.include_router(reports.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "k": 11}
