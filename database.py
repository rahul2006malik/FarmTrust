import os
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# Configure SQLite Database
DB_PATH = "farmtrust.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

Base = declarative_base()
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class ScanResult(Base):
    __tablename__ = "scan_results"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    disease_detected = Column(String)
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.now)
    risk_level = Column(String)
    location_lat = Column(Float, nullable=True)
    location_lon = Column(Float, nullable=True)
    treatment_applied = Column(String, nullable=True)

class FarmReport(Base):
    """
    Stores aggregated or user-submitted reports for the Live Map.
    This replaces the 'MOCK_OUTBREAKS' and random simulator.
    """
    __tablename__ = "farm_reports"

    id = Column(Integer, primary_key=True, index=True)
    lat = Column(Float)
    lon = Column(Float)
    disease = Column(String)
    severity_score = Column(Float) # 0.0 to 1.0
    report_date = Column(DateTime, default=datetime.now)
    farm_id = Column(String, nullable=True)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
