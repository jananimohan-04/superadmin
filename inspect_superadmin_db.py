import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "103.14.121.28",
    "port": 5432,
    "dbname": "postgres",
    "user": "postgres",
    "password": "Dev@123",
    "options": "-csearch_path=DMS"
}

def inspect():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # List all tables in DMS schema
        cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'DMS'")
        tables = [t['table_name'] for t in cur.fetchall()]
        print(f"Tables in DMS: {tables}")
        
        # Check specific tables if they exist
        for table in ['saas_tenants', 'features_master', 'tenant_features', 'workflow_history', 'workflow_templates']:
            if table in tables:
                print(f"--- Table Found: {table} ---")
                cur.execute(f"SELECT COUNT(*) FROM {table}")
                count = cur.fetchone()['count']
                print(f"Row count: {count}")
                
                # Show columns
                cur.execute(f"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{table}' AND table_schema = 'DMS'")
                cols = cur.fetchall()
                print(f"Columns: {[c['column_name'] for c in cols]}")
            else:
                print(f"--- Table Missing: {table} ---")
                
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    inspect()
