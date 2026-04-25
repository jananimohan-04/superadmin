import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "103.14.121.28",
    "port": 5432,
    "dbname": "postgres",
    "user": "postgres",
    "password": "Dev@123"
}

def test_final_query():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        # Exactly as in main.py
        query = """
        SELECT 
            wh.id, wh.instance_id, wi.tenant_id, 
            COALESCE(u.full_name, 'User #' || wh.user_id) as performed_by, 
            wh.action, 
            '' as from_state, '' as to_state, 
            wh.comments, wh.timestamp as created_at,
            t.name as tenant_name,
            wi.entity_type as module_name
        FROM "DMS".workflow_history wh
        JOIN "DMS".workflow_instances wi ON wh.instance_id = wi.id
        JOIN "DMS".saas_tenants t ON wi.tenant_id = t.id
        LEFT JOIN "DMS".saas_users u ON wh.user_id = u.id
        ORDER BY wh.timestamp DESC
        LIMIT 200
        """
        print("Running query...")
        cur.execute(query)
        res = cur.fetchall()
        print(f"Success! Found {len(res)} rows.")
        conn.close()
    except Exception as e:
        print(f"QUERY ERROR: {e}")

if __name__ == "__main__":
    test_final_query()
