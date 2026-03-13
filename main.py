from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import os

from database import Base, engine, SessionLocal, Donor

# Create the database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="JUST Blood Donor System")

# Pydantic schemas
class DonorBase(BaseModel):
    name: str
    roll: str
    department: str
    blood_group: str
    phone_number: str

class DonorCreate(DonorBase):
    pass

class DonorOut(DonorBase):
    id: int

    class Config:
        from_attributes = True

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# API Endpoints
@app.post("/api/donors/", response_model=DonorOut)
def create_donor(donor: DonorCreate, db: Session = Depends(get_db)):
    db_donor = Donor(**donor.model_dump())
    db.add(db_donor)
    db.commit()
    db.refresh(db_donor)
    return db_donor

@app.get("/api/donors/", response_model=List[DonorOut])
def read_donors(
    blood_group: Optional[str] = None,
    department: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Donor)
    if blood_group:
        # Exact match or case-insensitive for blood group? Exact for safety, but let's do search.
        query = query.filter(Donor.blood_group.ilike(f"%{blood_group}%"))
    if department:
        query = query.filter(Donor.department.ilike(f"%{department}%"))
    
    return query.all()

@app.delete("/api/donors/{donor_id}")
def delete_donor(donor_id: int, db: Session = Depends(get_db)):
    db_donor = db.query(Donor).filter(Donor.id == donor_id).first()
    if not db_donor:
        raise HTTPException(status_code=404, detail="Donor not found")
    db.delete(db_donor)
    db.commit()
    return {"ok": True}

# Add initial dummy data if empty to show the functionality
@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    count = db.query(Donor).count()
    if count == 0:
        dummy_data = [
            {"name": "Rahim Uddin", "roll": "180101", "department": "CSE", "blood_group": "A+", "phone_number": "01711111111"},
            {"name": "Karim Hossain", "roll": "190202", "department": "EEE", "blood_group": "B+", "phone_number": "01822222222"},
            {"name": "Sadia Islam", "roll": "200305", "department": "Pharmacy", "blood_group": "O+", "phone_number": "01933333333"},
            {"name": "Arif Ahmed", "roll": "210410", "department": "BBA", "blood_group": "AB-", "phone_number": "01544444444"},
            {"name": "Tania Akter", "roll": "190515", "department": "CSE", "blood_group": "O-", "phone_number": "01655555555"},
        ]
        for data in dummy_data:
            db_donor = Donor(**data)
            db.add(db_donor)
        db.commit()
    db.close()


frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_path):
    app.mount("/static", StaticFiles(directory=frontend_path), name="static")

    @app.get("/")
    def serve_index():
        return FileResponse(os.path.join(frontend_path, "index.html"))
