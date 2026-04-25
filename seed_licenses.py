
from backend.database import engine, SessionLocal
from backend import models

def seed_data():
    # Create tables
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Check if we already have licenses
    if db.query(models.LicenseModel).count() == 0:
        print("Seeding License Models...")
        plans = [
            {
                "name": "Enterprise Licence",
                "description": "Unlimited users, documents, departments, storage. Perpetual licence.",
                "price": "Custom",
                "period": "Perpetual",
                "color": "border-t-blue-600",
                "features": "Unlimited Users,Unlimited Documents,Unlimited Departments,Unlimited Storage,Dedicated Support,On-Premises Deployment",
                "recommended_for": "Large government deployments",
                "is_popular": False,
                "display_order": 1
            },
            {
                "name": "User-Based Licence",
                "description": "Limits concurrent users with system tracking.",
                "price": "$2,999",
                "period": "/year",
                "color": "border-t-purple-600",
                "features": "500 / 1,000 Users,Unlimited Documents,Unlimited Storage,Standard Support",
                "recommended_for": "Organization-wide access",
                "is_popular": True,
                "display_order": 2
            },
            {
                "name": "Document Volume Licence",
                "description": "Limits total documents stored in the system.",
                "price": "$1,499",
                "period": "/year",
                "color": "border-t-emerald-600",
                "features": "Unlimited Users,5M / 10M Documents,100 GB Storage,Basic Support",
                "recommended_for": "High-volume data centers",
                "is_popular": False,
                "display_order": 3
            },
            {
                "name": "Department-Based Licence",
                "description": "Limits active departments or state-wide access.",
                "price": "$999",
                "period": "/year",
                "color": "border-t-amber-600",
                "features": "Unlimited Users,5 / 20 Departments,50 GB Storage",
                "recommended_for": "Branch-level workflows",
                "is_popular": False,
                "display_order": 4
            },
            {
                "name": "Subscription Licence",
                "description": "Usage-based or contract subscription for cloud.",
                "price": "Variable",
                "period": "/contract",
                "color": "border-t-slate-600",
                "features": "Cloud Managed,Yearly Contracts,Usage-Based Billing,Auto-Scaling",
                "recommended_for": "Cloud-first deployments",
                "is_popular": False,
                "display_order": 5
            }
        ]
        
        for p in plans:
            db.add(models.LicenseModel(**p))
            
    # System License
    if db.query(models.SystemLicense).count() == 0:
        print("Seeding System License...")
        system_lic = {
            "org_name": "Gaza Government",
            "deployment_id": "GV-GZ-2026-001",
            "license_type": "Enterprise Licence",
            "status": "Valid",
            "expiry_date": "2030-12-31",
            "user_count": 840,
            "user_limit": 1000,
            "doc_count": 4200000,
            "doc_limit": 5000000,
            "fingerprint": "CPU-7721-UUID-8892-ETH-00-15-5D",
            "last_validated": "2026-03-24 10:00 AM"
        }
        db.add(models.SystemLicense(**system_lic))
        
    db.commit()
    db.close()
    print("Seeding complete!")

if __name__ == "__main__":
    seed_data()
