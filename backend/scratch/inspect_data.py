from sqlalchemy import create_engine, text
engine = create_engine('postgresql://postgres:Dev%40123@103.14.121.28:5432/postgres')
with engine.connect() as conn:
    print('--- Departments ---')
    try:
        res = conn.execute(text('SELECT department, count(*) as count FROM "DMS".qr_registry GROUP BY department'))
        for row in res:
            print(f"{row[0]}: {row[1]}")
    except Exception as e:
        print(f"Error: {e}")

    print('\n--- Recent Scans ---')
    try:
        res = conn.execute(text('SELECT scanned_at::date, count(*) as count FROM "DMS".qr_scan_logs GROUP BY scanned_at::date ORDER BY scanned_at::date DESC LIMIT 7'))
        for row in res:
            print(f"{row[0]}: {row[1]}")
    except Exception as e:
        print(f"Error: {e}")

    print('\n--- Unique Scanners ---')
    try:
        res = conn.execute(text('SELECT count(DISTINCT user_email) FROM "DMS".qr_scan_logs'))
        print(f"Unique scanners: {res.scalar()}")
    except Exception as e:
        print(f"Error: {e}")
