from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Service
from app.schemas import ServiceOut, ServiceIn
from app.core.deps import get_current_user, require_admin

router = APIRouter(prefix="/api/services", tags=["services"])


@router.get("", response_model=list[ServiceOut])
def list_services(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return db.query(Service).all()


@router.post("", response_model=ServiceOut)
def create_service(payload: ServiceIn, db: Session = Depends(get_db), _=Depends(require_admin)):
    s = Service(**payload.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@router.put("/{service_id}", response_model=ServiceOut)
def update_service(service_id: int, payload: ServiceIn, db: Session = Depends(get_db), _=Depends(require_admin)):
    s = db.get(Service, service_id)
    if not s:
        raise HTTPException(404, "Service not found")
    for k, v in payload.model_dump().items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return s


@router.delete("/{service_id}")
def delete_service(service_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    s = db.get(Service, service_id)
    if not s:
        raise HTTPException(404, "Service not found")
    db.delete(s)
    db.commit()
    return {"deleted": service_id}
