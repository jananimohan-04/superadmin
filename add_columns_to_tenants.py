"""
Add password_hash, role, force_password_change columns to the tenants table.
This merges the users table functionality into tenants.
"""
import psycopg2

conn = psycopg2.connect(
    host="103.14.121.28",
    port=5432,
    database="postgres",
    user="postgres",
    password="Dev@123"
)
conn.autocommit = True
cur = conn.cursor()

columns_to_add = [
    ("password_hash", "VARCHAR(255)"),
    ("role", "VARCHAR(50) DEFAULT 'TENANT_ADMIN'"),
    ("force_password_change", "BOOLEAN DEFAULT TRUE"),
]

for col_name, col_type in columns_to_add:
    try:
        cur.execute(f'ALTER TABLE "DMS"."tenants" ADD COLUMN {col_name} {col_type};')
        print(f"✅ Added column: {col_name}")
    except psycopg2.errors.DuplicateColumn:
        conn.rollback()
        conn.autocommit = True
        print(f"⚠️  Column already exists: {col_name}")
    except Exception as e:
        conn.rollback()
        conn.autocommit = True
        print(f"❌ Error adding {col_name}: {e}")

# Verify
cur.execute("""
    SELECT column_name, data_type, column_default 
    FROM information_schema.columns 
    WHERE table_schema = 'DMS' AND table_name = 'tenants' 
    ORDER BY ordinal_position;
""")
print("\n📋 Final tenants table structure:")
print("-" * 60)
for row in cur.fetchall():
    print(f"  {row[0]:25s} | {row[1]:15s} | {row[2] or ''}")

cur.close()
conn.close()
print("\n✅ Done! Tenants table now has all user fields merged in.")
