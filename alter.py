from backend.database import engine
from sqlalchemy import text

with engine.connect() as con:
    try:
        con.execute(text('ALTER TABLE "DMS".saas_tenants ADD COLUMN IF NOT EXISTS license_start_date VARCHAR;'))
        print("start date column added")
    except Exception as e:
        print(e)
        
    try:
        con.execute(text('ALTER TABLE "DMS".saas_tenants ADD COLUMN IF NOT EXISTS license_end_date VARCHAR;'))
        print("end date column added")
    except Exception as e:
        print(e)
    
    con.commit()
    print("Done!")
