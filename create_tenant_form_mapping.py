from backend.database import engine
from backend.models import TenantFormAssignment
from sqlalchemy.schema import CreateTable
import traceback

try:
    print("Creating tenant_form_assignments table...")
    TenantFormAssignment.__table__.create(bind=engine, checkfirst=True)
    print("Successfully created the table")
except Exception as e:
    print(f"Error: {e}")
    traceback.print_exc()
