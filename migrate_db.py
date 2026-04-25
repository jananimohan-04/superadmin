import os
import sys
from sqlalchemy import text
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from backend.database import SessionLocal

def migrate():
    db = SessionLocal()
    try:
        db.execute(text('ALTER TABLE "DMS".tenants ADD COLUMN IF NOT EXISTS license_id INTEGER;'))
        db.commit()
        print("Migration successful: added license_id to tenants")
    except Exception as e:
        print(f"Migration error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    migrate()
