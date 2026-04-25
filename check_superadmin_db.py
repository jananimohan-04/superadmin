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

def check_features():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Check features
        print("--- Features Master ---")
        cur.execute("SELECT * FROM features_master")
        for row in cur.fetchall():
            print(row)
            
        # Check if workflow history table exists
        print("\n--- Table Existence Check ---")
        cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'DMS'")
        tables = [t['table_name'] for t in cur.fetchall()]
        print(f"Tables in DMS: {tables}")
        
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_features()
