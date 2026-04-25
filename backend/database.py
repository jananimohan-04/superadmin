from sqlalchemy import create_engine, MetaData
from sqlalchemy.orm import sessionmaker, declarative_base

# Database Configuration (using superuser to ensure access)
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Dev%40123@103.14.121.28:5432/postgres"

# Note: Dev@123 needs percent encoding for @ sign in URL
# @ = %40

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"options": '-c search_path="DMS",public'}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
