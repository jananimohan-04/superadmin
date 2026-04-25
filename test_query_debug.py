import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "103.14.121.28",
    "port": 5432,
    "dbname": "postgres",
    "user": "postgres",
    "password": "Dev@123"
}

def test_query_step_by_step():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SET search_path TO \"DMS\"")
        
        # Test 1: Simple Join with Instance and Tenant
        print("Testing Join with Instance and Tenant...")
        cur.execute("""
            SELECT wh.id, wi.tenant_id, t.name
            FROM workflow_history wh
            JOIN workflow_instances wi ON wh.instance_id = wi.id
            JOIN saas_tenants t ON wi.tenant_id = t.id
            LIMIT 1
        """)
        print("Test 1 OK.")

        # Test 2: Left Join with Users
        print("\nTesting Left Join with Users...")
        cur.execute("""
            SELECT wh.id, u.name
            FROM workflow_history wh
            LEFT JOIN users u ON wh.user_id = u.id
            LIMIT 1
        """)
        print("Test 2 OK.")
        
        # Test 3: Total Combined
        print("\nTesting Combined Query...")
        cur.execute("""
            SELECT 
                wh.id, wh.instance_id, wi.tenant_id, 
                COALESCE(u.name, 'User #' || wh.user_id) as performed_by, 
                wh.action, 
                wh.comments, wh.timestamp as created_at,
                t.name as tenant_name,
                wi.entity_type as module_name
            FROM workflow_history wh
            JOIN workflow_instances wi ON wh.instance_id = wi.id
            JOIN saas_tenants t ON wi.tenant_id = t.id
            LEFT JOIN users u ON wh.user_id = u.id
            ORDER BY wh.timestamp DESC
            LIMIT 5
        """)
        print("Test 3 OK.")
        
        conn.close()
    except Exception as e:
        print(f"FAILED AT: {e}")

if __name__ == "__main__":
    test_query_step_by_step()
