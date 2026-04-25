from sqlalchemy import create_engine, text
from datetime import datetime, timedelta
import random

engine = create_engine('postgresql://postgres:Dev%40123@103.14.121.28:5432/postgres')

def seed():
    with engine.connect() as conn:
        print("Cleaning up old demo data...")
        conn.execute(text('DELETE FROM "DMS".qr_registry WHERE department != \'General\''))
        conn.execute(text('DELETE FROM "DMS".qr_scan_logs'))
        conn.commit()

        print("Seeding departments and registry...")
        departments = ["Human Resources", "Finance", "Legal", "Operations", "R&D", "Logistics", "IT Security"]
        entities = ["Document", "Box"]
        valid_qr_ids = []
        
        for i in range(50):
            qr_id = f"QR-{random.randint(10000, 99999)}"
            valid_qr_ids.append(qr_id)
            ent = random.choice(entities)
            dept = random.choice(departments)
            conn.execute(text(f"INSERT INTO \"DMS\".qr_registry (qr_id, entity_type, entity_id, department, status, created_at) VALUES ('{qr_id}', '{ent}', {random.randint(100, 999)}, '{dept}', 'ACTIVE', NOW())"))
        
        print("Seeding scan logs (Last 30 days)...")
        emails = ["admin@govvault.gov", "officer1@govvault.gov", "clerk@govvault.gov", "external@citizen.com"]
        
        for i in range(200):
            days_ago = random.randint(0, 30)
            scan_time = datetime.now() - timedelta(days=days_ago, hours=random.randint(0, 23))
            status = "SUCCESS" if random.random() > 0.15 else "FAILURE"
            qr_id = random.choice(valid_qr_ids)
            email = random.choice(emails)
            
            conn.execute(text(f"INSERT INTO \"DMS\".qr_scan_logs (doc_id, user_email, user_agent, ip_address, scanned_at, qr_id, status) VALUES ({random.randint(1, 100)}, '{email}', 'Mozilla/5.0', '192.168.1.{random.randint(1, 254)}', '{scan_time.isoformat()}', '{qr_id}', '{status}')"))
            
        conn.commit()
        print("Seeding complete!")

if __name__ == "__main__":
    seed()
