import sys
import random
from datetime import datetime, timedelta
from database import init_db, SessionLocal, ScanResult, FarmReport

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

def seed_data():
    init_db()
    db = SessionLocal()
    
    # Clear existing data to avoid duplicates for this demo
    db.query(ScanResult).delete()
    db.query(FarmReport).delete()
    
    # Base location (Central India)
    base_lat = 20.5937
    base_lon = 78.9629
    
    diseases = [
        "Tomato Early Blight", "Tomato Late Blight", "Tomato Bacterial Spot", 
        "Potato Early Blight", "Potato Late Blight", "Healthy", 
        "Corn Common Rust", "Rice Leaf Blast"
    ]
    
    print("🌱 Seeding synthetic farm data...")
    
    # Generate 50 synthetic scans
    for i in range(50):
        # Random location within ~10km
        lat = base_lat + random.uniform(-0.1, 0.1)
        lon = base_lon + random.uniform(-0.1, 0.1)
        
        disease = random.choices(diseases, weights=[0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1])[0]
        confidence = random.uniform(0.75, 0.99)
        
        # Date within last 30 days
        days_ago = random.randint(0, 30)
        timestamp = datetime.now() - timedelta(days=days_ago)
        
        scan = ScanResult(
            filename=f"demo_scan_{i}.jpg",
            disease_detected=disease,
            confidence=confidence,
            location_lat=lat,
            location_lon=lon,
            timestamp=timestamp,
            treatment_applied="Synthetic Treatment"
        )
        db.add(scan)

        # Create a matching FarmReport for "Outbreaks" if severity is high
        if disease != "Healthy" and random.random() > 0.7:
            report = FarmReport(
                lat=lat,
                lon=lon,
                disease=disease,
                severity_score=random.uniform(0.6, 0.9),
                report_date=timestamp,
                farm_id=f"farm_{random.randint(100, 999)}"
            )
            db.add(report)
            
    db.commit()
    print("✅ Database seeded with 50 scans and outbreak reports.")
    db.close()

if __name__ == "__main__":
    seed_data()
