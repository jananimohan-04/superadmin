from sqlalchemy import create_engine, text
engine = create_engine('postgresql://postgres:Dev%40123@103.14.121.28:5432/postgres')
with engine.connect() as conn:
    print('Attempting to add status column...')
    try:
        conn.execute(text('ALTER TABLE "DMS".qr_scan_logs ADD COLUMN status VARCHAR(50) DEFAULT \'SUCCESS\''))
        conn.commit()
        print('Column added successfully.')
    except Exception as e:
        print(f'Note: {e}')

    print('Attempting to create and save default values for configs...')
    # This might fail if models are not synced, but we just want the DB column for now
