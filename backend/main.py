from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from typing import List
import hashlib

import models, schemas
from database import engine, get_db

# Create the FastAPI app
app = FastAPI(title="GA GovVault Admin API")

# Configure CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "GovVault Admin API is running"}

# --- Helper for Audit Logs ---
def log_action(db: Session, action: str, performed_by: str, tenant_id: int = None, entity_type: str = None, entity_id: int = None, details: str = None):
    audit = models.AuditLog(
        action=action,
        performed_by=performed_by,
        tenant_id=tenant_id,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details
    )
    db.add(audit)
    db.commit()

# Simple password hashing helper
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

# --- Tenant Endpoints ---

@app.get("/api/tenants", response_model=List[schemas.Tenant])
async def get_tenants(db: Session = Depends(get_db)):
    tenants = db.query(models.Tenant).all()
    return tenants

@app.get("/api/tenants/{tenant_id}", response_model=schemas.Tenant)
async def get_tenant(tenant_id: int, db: Session = Depends(get_db)):
    db_tenant = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not db_tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return db_tenant

@app.post("/api/tenants/{tenant_id}/status")
async def toggle_tenant_status(tenant_id: int, toggle: schemas.StatusToggle, db: Session = Depends(get_db)):
    db_tenant = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not db_tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    db_tenant.status = toggle.status
    db.commit()
    log_action(db, "Tenant Status Changed", "SUPER_ADMIN", tenant_id, "Tenant", tenant_id, f"Changed status to {toggle.status}")
    return {"status": "success", "new_status": toggle.status}

@app.put("/api/tenants/{tenant_id}", response_model=schemas.Tenant)
async def update_tenant(tenant_id: int, update: schemas.TenantUpdate, db: Session = Depends(get_db)):
    db_tenant = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not db_tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    changes = []
    update_data = update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        old_val = getattr(db_tenant, key)
        if old_val != value:
            setattr(db_tenant, key, value)
            changes.append(f"{key}: {old_val} -> {value}")
    
    if changes:
        db.commit()
        db.refresh(db_tenant)
        log_action(db, "Tenant Profile Updated", "SUPER_ADMIN", tenant_id, "Tenant", tenant_id, f"Changes: {', '.join(changes)}")
    
    return db_tenant

@app.post("/api/tenants", response_model=schemas.Tenant, status_code=status.HTTP_201_CREATED)
async def create_tenant(tenant: schemas.TenantCreate, db: Session = Depends(get_db)):
    # Validate uniqueness
    db_tenant = db.query(models.Tenant).filter(
        (models.Tenant.subdomain == tenant.subdomain) | 
        (models.Tenant.admin_email == tenant.admin_email)
    ).first()
    if db_tenant:
        raise HTTPException(status_code=400, detail="Subdomain or Admin Email already registered")
    
    # Create tenant with password stored directly (no hash, as requested)
    tenant_data = tenant.model_dump(exclude={"password"})
    new_tenant = models.Tenant(
        **tenant_data,
        password_hash=tenant.password,
        role="TENANT_ADMIN",
        force_password_change=True
    )
    db.add(new_tenant)
    db.commit()
    db.refresh(new_tenant)

    # Assign default policies
    default_captcha = db.query(models.CaptchaPolicy).filter(models.CaptchaPolicy.is_default == True).first()
    default_password = db.query(models.PasswordPolicy).filter(models.PasswordPolicy.is_default == True).first()
    default_lockout = db.query(models.LockoutPolicy).filter(models.LockoutPolicy.is_default == True).first()
    default_registration = db.query(models.RegistrationPolicy).filter(models.RegistrationPolicy.is_default == True).first()

    assignment = models.TenantPolicyAssignment(
        tenant_id=new_tenant.id,
        captcha_policy_id=default_captcha.id if default_captcha else None,
        password_policy_id=default_password.id if default_password else None,
        lockout_policy_id=default_lockout.id if default_lockout else None,
        registration_policy_id=default_registration.id if default_registration else None
    )
    db.add(assignment)
    db.commit()

    log_action(db, "Tenant Created", "SUPER_ADMIN", new_tenant.id, "Tenant", new_tenant.id, f"Created tenant {new_tenant.name} with subdomain {new_tenant.subdomain}")
    return new_tenant

# --- Feature Master Endpoints ---

@app.get("/api/features", response_model=List[schemas.Feature])
async def get_features_master(db: Session = Depends(get_db)):
    return db.query(models.FeatureMaster).all()

@app.post("/api/features", response_model=schemas.Feature, status_code=status.HTTP_201_CREATED)
async def create_feature_master(feature: schemas.FeatureCreate, db: Session = Depends(get_db)):
    db_feature = db.query(models.FeatureMaster).filter(models.FeatureMaster.code == feature.code).first()
    if db_feature:
        raise HTTPException(status_code=400, detail="Feature code already exists")
    
    new_feature = models.FeatureMaster(**feature.model_dump())
    db.add(new_feature)
    db.commit()
    db.refresh(new_feature)
    log_action(db, "Feature Created", "SUPER_ADMIN", None, "Feature", new_feature.id, f"Created master feature {new_feature.name}")
    return new_feature

@app.post("/api/features/{feature_id}/status")
async def toggle_feature_status(feature_id: int, toggle: schemas.StatusToggle, db: Session = Depends(get_db)):
    db_feature = db.query(models.FeatureMaster).filter(models.FeatureMaster.id == feature_id).first()
    if not db_feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    db_feature.status = toggle.status
    db.commit()
    log_action(db, "Feature Status Changed", "SUPER_ADMIN", None, "Feature", feature_id, f"Changed feature status to {toggle.status}")
    return {"status": "success", "new_status": toggle.status}

# --- Tenant Feature Assignment Endpoints ---

@app.get("/api/tenants/{tenant_id}/features")
async def get_tenant_features(tenant_id: int, db: Session = Depends(get_db)):
    master_features = db.query(models.FeatureMaster).all()
    tenant_features = db.query(models.TenantFeature).filter(models.TenantFeature.tenant_id == tenant_id).all()
    enabled_map = {tf.feature_id: tf.is_enabled for tf in tenant_features}
    
    result = []
    for f in master_features:
        result.append({
            "id": f.id,
            "name": f.name,
            "code": f.code,
            "description": f.description,
            "status": f.status,
            "created_at": f.created_at,
            "is_enabled": enabled_map.get(f.id, False)
        })
    return result

@app.post("/api/tenants/{tenant_id}/features/toggle")
async def toggle_tenant_feature(tenant_id: int, toggle: schemas.TenantFeatureToggle, db: Session = Depends(get_db)):
    # Rule 10.5: Inactive features cannot be assigned
    master_feat = db.query(models.FeatureMaster).filter(models.FeatureMaster.id == toggle.feature_id).first()
    if master_feat and master_feat.status != "Active" and toggle.is_enabled:
        raise HTTPException(status_code=400, detail="Cannot enable an Inactive master feature")

    db_feature = db.query(models.TenantFeature).filter(
        models.TenantFeature.tenant_id == tenant_id,
        models.TenantFeature.feature_id == toggle.feature_id
    ).first()
    
    if db_feature:
        db_feature.is_enabled = toggle.is_enabled
    else:
        db_feature = models.TenantFeature(
            tenant_id=tenant_id,
            feature_id=toggle.feature_id,
            is_enabled=toggle.is_enabled
        )
        db.add(db_feature)
    
    db.commit()
    log_action(db, "Feature Toggled", "SUPER_ADMIN", tenant_id, "TenantFeature", toggle.feature_id, f"Set feature to {toggle.is_enabled}")
    return {"status": "success", "is_enabled": toggle.is_enabled}

# --- Auditing & Password Ops ---

@app.get("/api/audit-logs", response_model=List[schemas.AuditLog])
async def get_audit_logs(tenant_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.AuditLog)
    if tenant_id:
        query = query.filter(models.AuditLog.tenant_id == tenant_id)
    return query.order_by(models.AuditLog.created_at.desc()).limit(100).all()

@app.post("/api/tenants/{tenant_id}/reset-password")
async def reset_tenant_password(tenant_id: int, db: Session = Depends(get_db)):
    db_tenant = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not db_tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    db_tenant.force_password_change = True
    db.commit()
    log_action(db, "Password Reset Initiated", "SUPER_ADMIN", tenant_id, "Tenant", tenant_id, f"Forced password change for {db_tenant.admin_email}")
    return {"status": "success", "message": "Password reset triggered"}
@app.post("/api/login", response_model=schemas.LoginResponse)
async def login(login_data: schemas.SuperAdminLogin, db: Session = Depends(get_db)):
    user = db.query(models.SuperAdminUser).filter(models.SuperAdminUser.user_id == login_data.user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    
    # Check password directly (as per user instruction to take from db, usually we hash but following instructions)
    if user.password != login_data.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    
    log_action(db, "Login Successful", user.user_id, None, "SuperAdmin", user.id, f"Super Admin {user.user_id} logged in")
    
    return {
        "message": "Login successful",
        "user_id": user.user_id,
        "status": "success"
    }

# --- Security Policy Endpoints ---

# Captcha Policy
@app.get("/api/policies/captcha", response_model=List[schemas.CaptchaPolicy])
async def get_captcha_policies(db: Session = Depends(get_db)):
    return db.query(models.CaptchaPolicy).all()

@app.post("/api/policies/captcha", response_model=schemas.CaptchaPolicy)
async def create_captcha_policy(policy: schemas.CaptchaPolicyCreate, db: Session = Depends(get_db)):
    if policy.is_default:
        db.query(models.CaptchaPolicy).update({"is_default": False})
    new_policy = models.CaptchaPolicy(**policy.model_dump())
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    log_action(db, "Captcha Policy Created", "SUPER_ADMIN", None, "CaptchaPolicy", new_policy.id, f"Created {new_policy.name}")
    return new_policy

@app.patch("/api/policies/captcha/{policy_id}/default")
async def set_default_captcha_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.CaptchaPolicy).filter(models.CaptchaPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.query(models.CaptchaPolicy).update({"is_default": False})
    policy.is_default = True
    db.commit()
    return {"status": "success", "is_default": True}

@app.delete("/api/policies/captcha/{policy_id}")
async def delete_captcha_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.CaptchaPolicy).filter(models.CaptchaPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.delete(policy)
    db.commit()
    return {"status": "success"}

# Password Policy
@app.get("/api/policies/password", response_model=List[schemas.PasswordPolicy])
async def get_password_policies(db: Session = Depends(get_db)):
    return db.query(models.PasswordPolicy).all()

@app.post("/api/policies/password", response_model=schemas.PasswordPolicy)
async def create_password_policy(policy: schemas.PasswordPolicyCreate, db: Session = Depends(get_db)):
    if policy.is_default:
        db.query(models.PasswordPolicy).update({"is_default": False})
    new_policy = models.PasswordPolicy(**policy.model_dump())
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    log_action(db, "Password Policy Created", "SUPER_ADMIN", None, "PasswordPolicy", new_policy.id, f"Created {new_policy.name}")
    return new_policy

@app.patch("/api/policies/password/{policy_id}/default")
async def set_default_password_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.PasswordPolicy).filter(models.PasswordPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.query(models.PasswordPolicy).update({"is_default": False})
    policy.is_default = True
    db.commit()
    return {"status": "success", "is_default": True}

@app.delete("/api/policies/password/{policy_id}")
async def delete_password_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.PasswordPolicy).filter(models.PasswordPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.delete(policy)
    db.commit()
    return {"status": "success"}

# Lockout Policy
@app.get("/api/policies/lockout", response_model=List[schemas.LockoutPolicy])
async def get_lockout_policies(db: Session = Depends(get_db)):
    return db.query(models.LockoutPolicy).all()

@app.post("/api/policies/lockout", response_model=schemas.LockoutPolicy)
async def create_lockout_policy(policy: schemas.LockoutPolicyCreate, db: Session = Depends(get_db)):
    if policy.is_default:
        db.query(models.LockoutPolicy).update({"is_default": False})
    new_policy = models.LockoutPolicy(**policy.model_dump())
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    log_action(db, "Lockout Policy Created", "SUPER_ADMIN", None, "LockoutPolicy", new_policy.id, f"Created {new_policy.name}")
    return new_policy

@app.patch("/api/policies/lockout/{policy_id}/default")
async def set_default_lockout_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.LockoutPolicy).filter(models.LockoutPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.query(models.LockoutPolicy).update({"is_default": False})
    policy.is_default = True
    db.commit()
    return {"status": "success", "is_default": True}

@app.delete("/api/policies/lockout/{policy_id}")
async def delete_lockout_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.LockoutPolicy).filter(models.LockoutPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.delete(policy)
    db.commit()
    return {"status": "success"}

# Registration Policy
@app.get("/api/policies/registration", response_model=List[schemas.RegistrationPolicy])
async def get_registration_policies(db: Session = Depends(get_db)):
    return db.query(models.RegistrationPolicy).all()

@app.post("/api/policies/registration", response_model=schemas.RegistrationPolicy)
async def create_registration_policy(policy: schemas.RegistrationPolicyCreate, db: Session = Depends(get_db)):
    if policy.is_default:
        db.query(models.RegistrationPolicy).update({"is_default": False})
    new_policy = models.RegistrationPolicy(**policy.model_dump())
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    log_action(db, "Registration Policy Created", "SUPER_ADMIN", None, "RegistrationPolicy", new_policy.id, f"Created {new_policy.name}")
    return new_policy

@app.patch("/api/policies/registration/{policy_id}/default")
async def set_default_registration_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.RegistrationPolicy).filter(models.RegistrationPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.query(models.RegistrationPolicy).update({"is_default": False})
    policy.is_default = True
    db.commit()
    return {"status": "success", "is_default": True}

@app.delete("/api/policies/registration/{policy_id}")
async def delete_registration_policy(policy_id: int, db: Session = Depends(get_db)):
    policy = db.query(models.RegistrationPolicy).filter(models.RegistrationPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    db.delete(policy)
    db.commit()
    return {"status": "success"}

# Policy Assignment to Tenants
@app.get("/api/tenants/{tenant_id}/policies", response_model=schemas.TenantPolicyAssignment)
async def get_tenant_policies(tenant_id: int, db: Session = Depends(get_db)):
    assignment = db.query(models.TenantPolicyAssignment).filter(models.TenantPolicyAssignment.tenant_id == tenant_id).first()
    if not assignment:
        # Create default assignment if not exists
        default_captcha = db.query(models.CaptchaPolicy).filter(models.CaptchaPolicy.is_default == True).first()
        default_password = db.query(models.PasswordPolicy).filter(models.PasswordPolicy.is_default == True).first()
        default_lockout = db.query(models.LockoutPolicy).filter(models.LockoutPolicy.is_default == True).first()
        default_registration = db.query(models.RegistrationPolicy).filter(models.RegistrationPolicy.is_default == True).first()

        assignment = models.TenantPolicyAssignment(
            tenant_id=tenant_id,
            captcha_policy_id=default_captcha.id if default_captcha else None,
            password_policy_id=default_password.id if default_password else None,
            lockout_policy_id=default_lockout.id if default_lockout else None,
            registration_policy_id=default_registration.id if default_registration else None
        )
        db.add(assignment)
        db.commit()
        db.refresh(assignment)
    return assignment

@app.post("/api/tenants/{tenant_id}/policies", response_model=schemas.TenantPolicyAssignment)
async def update_tenant_policies(tenant_id: int, update: schemas.TenantPolicyAssignmentBase, db: Session = Depends(get_db)):
    assignment = db.query(models.TenantPolicyAssignment).filter(models.TenantPolicyAssignment.tenant_id == tenant_id).first()
    if not assignment:
        assignment = models.TenantPolicyAssignment(tenant_id=tenant_id)
        db.add(assignment)
    
    assignment.captcha_policy_id = update.captcha_policy_id
    assignment.password_policy_id = update.password_policy_id
    assignment.lockout_policy_id = update.lockout_policy_id
    assignment.registration_policy_id = update.registration_policy_id
    
    db.commit()
    db.refresh(assignment)
    log_action(db, "Tenant Policies Updated", "SUPER_ADMIN", tenant_id, "PolicyAssignment", assignment.id, "Updated security policy mappings")
    return assignment

# --- License Endpoints ---

@app.get("/api/license/models", response_model=List[schemas.LicenseModel])
async def get_license_models(db: Session = Depends(get_db)):
    return db.query(models.LicenseModel).order_by(models.LicenseModel.display_order).all()

@app.post("/api/license/models", response_model=schemas.LicenseModel, status_code=status.HTTP_201_CREATED)
async def create_license_model(model: schemas.LicenseModelCreate, db: Session = Depends(get_db)):
    db_model = models.LicenseModel(**model.model_dump())
    db.add(db_model)
    db.commit()
    db.refresh(db_model)
    log_action(db, "License Model Created", "SUPER_ADMIN", None, "LicenseModel", db_model.id, f"Created {db_model.name}")
    return db_model

@app.get("/api/license/system", response_model=schemas.SystemLicense)
async def get_system_license(db: Session = Depends(get_db)):
    license = db.query(models.SystemLicense).first()
    if not license:
        raise HTTPException(status_code=404, detail="System license not found")
    return license

# --- Builder Endpoints (Document Master) ---

@app.get("/api/builder/forms", response_model=List[schemas.DocumentMaster])
async def get_document_forms(db: Session = Depends(get_db)):
    return db.query(models.DocumentMaster).all()

@app.post("/api/builder/forms", response_model=schemas.DocumentMaster)
async def create_document_form(form_data: schemas.DocumentMasterCreate, db: Session = Depends(get_db)):
    new_form = models.DocumentMaster(**form_data.model_dump())
    db.add(new_form)
    db.commit()
    db.refresh(new_form)
    log_action(db, "Form Created", "SUPER_ADMIN", None, "DocumentMaster", new_form.id, f"Created document form {new_form.name}")
    return new_form

@app.put("/api/builder/forms/{form_id}", response_model=schemas.DocumentMaster)
async def update_document_form(form_id: int, form_data: schemas.DocumentMasterCreate, db: Session = Depends(get_db)):
    db_form = db.query(models.DocumentMaster).filter(models.DocumentMaster.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    for key, value in form_data.model_dump().items():
        setattr(db_form, key, value)
    
    db.commit()
    db.refresh(db_form)
    log_action(db, "Form Updated", "SUPER_ADMIN", None, "DocumentMaster", db_form.id, f"Updated document form {db_form.name}")
    return db_form

@app.delete("/api/builder/forms/{form_id}")
async def delete_document_form(form_id: int, db: Session = Depends(get_db)):
    db_form = db.query(models.DocumentMaster).filter(models.DocumentMaster.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
    db.delete(db_form)
    db.commit()
    log_action(db, "Form Deleted", "SUPER_ADMIN", None, "DocumentMaster", form_id, f"Deleted document form {form_id}")
    return {"status": "success"}

@app.get("/api/builder/forms/{form_id}/tenants", response_model=List[int])
async def get_form_tenants(form_id: int, db: Session = Depends(get_db)):
    assignments = db.query(models.TenantFormAssignment).filter(models.TenantFormAssignment.form_id == form_id).all()
    return [a.tenant_id for a in assignments]

@app.post("/api/builder/forms/{form_id}/tenants")
async def update_form_tenants(form_id: int, assignment: schemas.FormTenantAssignmentUpdate, db: Session = Depends(get_db)):
    db.query(models.TenantFormAssignment).filter(models.TenantFormAssignment.form_id == form_id).delete()
    new_assignments = [models.TenantFormAssignment(form_id=form_id, tenant_id=t_id) for t_id in assignment.tenant_ids]
    db.add_all(new_assignments)
    db.commit()
    return {"status": "success", "mapped_tenants": assignment.tenant_ids}

@app.get("/api/tenants/{tenant_id}/forms")
async def get_tenant_forms(tenant_id: int, db: Session = Depends(get_db)):
    all_forms = db.query(models.DocumentMaster).all()
    tenant_forms = db.query(models.TenantFormAssignment).filter(models.TenantFormAssignment.tenant_id == tenant_id).all()
    assigned_form_ids = {tf.form_id for tf in tenant_forms}
    
    result = []
    for f in all_forms:
        # We manually convert to dict then add is_assigned
        form_dict = {
            "id": f.id,
            "name": f.name,
            "department": f.department,
            "category": f.category,
            "doc_type": f.doc_type,
            "description": f.description,
            "custom_fields": f.custom_fields,
            "created_by": f.created_by,
            "modified_by": f.modified_by,
            "created_at": f.created_at,
            "updated_at": f.updated_at,
            "is_assigned": f.id in assigned_form_ids
        }
        result.append(form_dict)
    return result

@app.post("/api/tenants/{tenant_id}/forms/toggle")
async def toggle_tenant_form(tenant_id: int, toggle: schemas.TenantFormToggle, db: Session = Depends(get_db)):
    db_assignment = db.query(models.TenantFormAssignment).filter(
        models.TenantFormAssignment.tenant_id == tenant_id,
        models.TenantFormAssignment.form_id == toggle.form_id
    ).first()
    
    if toggle.is_assigned:
        if not db_assignment:
            db_assignment = models.TenantFormAssignment(
                tenant_id=tenant_id,
                form_id=toggle.form_id
            )
            db.add(db_assignment)
    else:
        if db_assignment:
            db.delete(db_assignment)
    
    db.commit()
    log_action(db, "Form Toggled", "SUPER_ADMIN", tenant_id, "TenantForm", toggle.form_id, f"Set form assignment to {toggle.is_assigned}")
    return {"status": "success", "is_assigned": toggle.is_assigned}

# --- Governance: Workflow Templates ---

@app.get("/api/governance/templates", response_model=List[schemas.WorkflowTemplate])
async def get_workflow_templates(db: Session = Depends(get_db)):
    templates = db.query(models.WorkflowTemplate).all()
    # Eager load steps (lazy way since we have small amount of data)
    for t in templates:
        t.steps = db.query(models.WorkflowTemplateStep).filter(models.WorkflowTemplateStep.template_id == t.id).order_by(models.WorkflowTemplateStep.step_order).all()
    return templates

@app.post("/api/governance/templates", response_model=schemas.WorkflowTemplate)
async def create_workflow_template(template: schemas.WorkflowTemplateCreate, db: Session = Depends(get_db)):
    new_template = models.WorkflowTemplate(
        name=template.name,
        description=template.description,
        trigger_type=template.trigger_type,
        module_type=template.module_type,
        is_active=template.is_active
    )
    db.add(new_template)
    db.commit()
    db.refresh(new_template)
    
    for step in template.steps:
        new_step = models.WorkflowTemplateStep(
            template_id=new_template.id,
            step_name=step.step_name,
            step_order=step.step_order,
            actions=step.actions,
            assigned_role=step.assigned_role
        )
        db.add(new_step)
    
    db.commit()
    db.refresh(new_template)
    new_template.steps = db.query(models.WorkflowTemplateStep).filter(models.WorkflowTemplateStep.template_id == new_template.id).order_by(models.WorkflowTemplateStep.step_order).all()
    return new_template

@app.delete("/api/governance/templates/{template_id}")
async def delete_workflow_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(models.WorkflowTemplate).filter(models.WorkflowTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    db.delete(template)
    db.commit()
    return {"status": "success"}

# --- Governance: Cross-Tenant Audit ---

from sqlalchemy import text

@app.get("/api/governance/workflow-audit", response_model=List[schemas.WorkflowHistoryAudit])
async def get_cross_tenant_workflow_audit(db: Session = Depends(get_db)):
    try:
        query = text("""
            SELECT 
                wh.id, wh.instance_id, wi.tenant_id, 
                COALESCE(u.name, 'System') as performed_by, 
                wh.action, 
                '' as from_state, '' as to_state, 
                wh.comments, wh.timestamp as created_at,
                t.name as tenant_name,
                wi.entity_type as module_name
            FROM "DMS".workflow_history wh
            JOIN "DMS".workflow_instances wi ON wh.instance_id = wi.id
            JOIN "DMS".saas_tenants t ON wi.tenant_id = t.id
            LEFT JOIN "DMS".users u ON wh.user_id = u.id
            ORDER BY wh.timestamp DESC
            LIMIT 200
        """)
        
        result = db.execute(query)
        logs = []
        for row in result.mappings():
            logs.append(dict(row))
        return logs
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(f"Workflow Audit Error: {error_msg}")
        raise HTTPException(status_code=500, detail="Internal Server Error during Audit Query")

@app.post("/api/governance/templates/{template_id}/clone/{tenant_id}")
async def clone_template_to_tenant(template_id: int, tenant_id: int, db: Session = Depends(get_db)):
    # 1. Get the template
    template = db.query(models.WorkflowTemplate).filter(models.WorkflowTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # 2. Create the tenant-specific workflow
    new_workflow = models.Workflow(
        name=f"{template.name} (Cloned)",
        description=template.description,
        trigger_type=template.trigger_type,
        module_type=template.module_type,
        tenant_id=tenant_id,
        is_active=True
    )
    db.add(new_workflow)
    db.flush() # Get the new workflow ID
    
    # 3. Clone steps
    template_steps = db.query(models.WorkflowTemplateStep).filter(models.WorkflowTemplateStep.template_id == template_id).order_by(models.WorkflowTemplateStep.step_order).all()
    
    for t_step in template_steps:
        step = models.WorkflowStep(
            workflow_id=new_workflow.id,
            step_name=t_step.step_name,
            step_order=t_step.step_order,
            assigned_role=t_step.assigned_role,
            actions=t_step.actions
        )
        db.add(step)
    
    db.commit()
    return {"status": "success", "workflow_id": new_workflow.id}

# --- Superadmin QR Configuration Endpoints ---

@app.get("/api/qr/config", response_model=schemas.QRCodeConfigBase)
async def get_qr_config(db: Session = Depends(get_db)):
    config = db.query(models.QRCodeConfig).first()
    if not config:
        return schemas.QRCodeConfigBase()
    return config

@app.post("/api/qr/config", response_model=schemas.QRCodeConfig)
async def update_qr_config(config_in: schemas.QRCodeConfigBase, db: Session = Depends(get_db)):
    config = db.query(models.QRCodeConfig).first()
    if not config:
        config = models.QRCodeConfig(**config_in.dict())
        db.add(config)
    else:
        for key, value in config_in.dict().items():
            setattr(config, key, value)
    db.commit()
    db.refresh(config)
    return config

@app.get("/api/qr/security", response_model=schemas.QRSecurityRuleBase)
async def get_qr_security(db: Session = Depends(get_db)):
    security = db.query(models.QRSecurityRule).first()
    if not security:
        return schemas.QRSecurityRuleBase()
    return security

@app.post("/api/qr/security", response_model=schemas.QRSecurityRule)
async def update_qr_security(security_in: schemas.QRSecurityRuleBase, db: Session = Depends(get_db)):
    security = db.query(models.QRSecurityRule).first()
    if not security:
        security = models.QRSecurityRule(**security_in.dict())
        db.add(security)
    else:
        for key, value in security_in.dict().items():
            setattr(security, key, value)
    db.commit()
    db.refresh(security)
    return security

@app.get("/api/qr/master", response_model=schemas.QRMasterDataBase)
async def get_qr_master(db: Session = Depends(get_db)):
    master = db.query(models.QRMasterData).first()
    if not master:
        return schemas.QRMasterDataBase()
    return master

@app.post("/api/qr/master", response_model=schemas.QRMasterData)
async def update_qr_master(master_in: schemas.QRMasterDataBase, db: Session = Depends(get_db)):
    master = db.query(models.QRMasterData).first()
    if not master:
        master = models.QRMasterData(**master_in.dict())
        db.add(master)
    else:
        for key, value in master_in.dict().items():
            setattr(master, key, value)
    db.commit()
    db.refresh(master)
    return master

@app.get("/api/qr/box-tracking", response_model=schemas.BoxTrackingConfigBase)
async def get_box_tracking(db: Session = Depends(get_db)):
    tracking = db.query(models.BoxTrackingConfig).first()
    if not tracking:
        return schemas.BoxTrackingConfigBase()
    return tracking

@app.post("/api/qr/box-tracking", response_model=schemas.BoxTrackingConfig)
async def update_box_tracking(tracking_in: schemas.BoxTrackingConfigBase, db: Session = Depends(get_db)):
    tracking = db.query(models.BoxTrackingConfig).first()
    if not tracking:
        tracking = models.BoxTrackingConfig(**tracking_in.dict())
        db.add(tracking)
    else:
        for key, value in tracking_in.dict().items():
            setattr(tracking, key, value)
    db.commit()
    db.refresh(tracking)
    return tracking

@app.get("/api/qr/reports", response_model=schemas.QRReportMetrics)
async def get_qr_reports(db: Session = Depends(get_db)):
    # 1. Basic Counts
    total_qr = db.query(models.QRRegistry).count()
    doc_qr = db.query(models.QRRegistry).filter(models.QRRegistry.entity_type.ilike('%document%')).count()
    box_qr = db.query(models.QRRegistry).filter(models.QRRegistry.entity_type.ilike('%box%')).count()
    
    total_scans = db.query(models.QRScanLog).count()
    unique_scanners = db.query(models.QRScanLog.user_email).distinct().count()
    
    # 2. Success/Failure Dist
    success_count = db.query(models.QRScanLog).filter(models.QRScanLog.status == "SUCCESS").count()
    failure_count = db.query(models.QRScanLog).filter(models.QRScanLog.status == "FAILURE").count()
    
    # 3. Scans By Date (Last 30 days)
    scans_date_query = db.query(
        cast(models.QRScanLog.scanned_at, Date).label('date'),
        func.count(models.QRScanLog.id).label('count')
    ).group_by(cast(models.QRScanLog.scanned_at, Date)).order_by('date').all()
    
    scans_by_date = [{"date": str(r.date), "count": r.count} for r in scans_date_query]
    
    # 4. Department Stats
    dept_query = db.query(
        models.QRRegistry.department,
        func.count(models.QRRegistry.qr_id).label('count')
    ).group_by(models.QRRegistry.department).all()
    
    department_stats = [{"department": r.department or "Unknown", "count": r.count} for r in dept_query]
    
    return {
        "total_qr_generated": total_qr,
        "document_qr_count": doc_qr,
        "box_qr_count": box_qr,
        "total_scans": total_scans,
        "unique_scanners": unique_scanners,
        "success_count": success_count,
        "failure_count": failure_count,
        "scans_by_date": scans_by_date,
        "department_stats": department_stats
    }
