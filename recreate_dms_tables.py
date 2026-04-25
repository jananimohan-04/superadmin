import psycopg2
from backend.database import engine
from backend.models import Base

# Drop only the tables we manage here, keeping the rest of DMS intact
conn = psycopg2.connect(
    host="103.14.121.28",
    port=5432,
    database="postgres",
    user="postgres",
    password="Dev@123"
)
conn.autocommit = True
cur = conn.cursor()

tables_to_drop = [
    '"DMS"."tenant_features"',
    '"DMS"."audit_logs"',
    '"DMS"."tenants"',
    '"DMS"."features_master"',
    '"DMS"."users"' # Dropping users too since it's merged
]

print("Dropping old UUID tables...")
for table in tables_to_drop:
    try:
        cur.execute(f"DROP TABLE IF EXISTS {table} CASCADE;")
        print(f"✅ Dropped {table}")
    except Exception as e:
        print(f"❌ Failed to drop {table}: {e}")

cur.close()
conn.close()

print("\nRecreating tables with INT auto-increment IDs...")
Base.metadata.create_all(bind=engine)
print("✅ Recreated tenants, features_master, tenant_features, audit_logs with INT IDs.")
