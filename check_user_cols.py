import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "103.14.121.28",
    "port": 5432,
    "dbname": "postgres",
    "user": "postgres",
    "password": "Dev@123"
}

def check_user_tables():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SET search_path TO \"DMS\"")
        
        for table in ['saas_users', 'users']:
            print(f"--- Columns for {table} ---")
            cur.execute(f"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{table}' AND table_schema = 'DMS'")
            for c in cur.fetchall():
                print(f"  {c['column_name']} ({c['data_type']})")
        
        conn.close()
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    check_user_tables()
