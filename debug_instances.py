import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "103.14.121.28",
    "port": 5432,
    "dbname": "postgres",
    "user": "postgres",
    "password": "Dev@123"
}

def debug_instances():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SET search_path TO \"DMS\"")
        
        print("Introspecting 'workflow_instances'...")
        cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'workflow_instances' AND table_schema = 'DMS'")
        for c in cur.fetchall():
            print(f"  {c['column_name']} ({c['data_type']})")
            
        conn.close()
    except Exception as e:
        print(f"DEBUG ERROR: {e}")

if __name__ == "__main__":
    debug_instances()
