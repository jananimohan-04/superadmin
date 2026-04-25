from sqlalchemy import Column, String, Boolean, TIMESTAMP, ForeignKey, Integer, func
from database import Base

class Tenant(Base):
    __tablename__ = "saas_tenants"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    subdomain = Column(String, unique=True, nullable=False)
    admin_name = Column(String)
    admin_email = Column(String, unique=True, nullable=False)
    contact_number = Column(String)
    address = Column(String)
    status = Column(String, default="Active")
    password_hash = Column(String)
    role = Column(String, default="TENANT_ADMIN")
    force_password_change = Column(Boolean, default=True)
    license_id = Column(Integer, ForeignKey("DMS.saas_license_models.id"), nullable=True)
    license_start_date = Column(String, nullable=True)
    license_end_date = Column(String, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class FeatureMaster(Base):
    __tablename__ = "features_master"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False)
    description = Column(String)
    status = Column(String, default="Active")
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class TenantFeature(Base):
    __tablename__ = "tenant_features"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    tenant_id = Column(Integer, ForeignKey("DMS.saas_tenants.id"))
    feature_id = Column(Integer, ForeignKey("DMS.features_master.id"))
    is_enabled = Column(Boolean, default=True)
    limit_value = Column(Integer)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class AuditLog(Base):
    __tablename__ = "saas_audit_logs"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    action = Column(String, nullable=False)
    performed_by = Column(String, nullable=False)
    tenant_id = Column(Integer, ForeignKey("DMS.saas_tenants.id"), nullable=True)
    entity_type = Column(String)
    entity_id = Column(Integer)
    details = Column(String)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
class SuperAdminUser(Base):
    __tablename__ = "saas_superadmin_users"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class LicenseModel(Base):
    __tablename__ = "saas_license_models"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    description = Column(String)
    price = Column(String)
    period = Column(String)
    color = Column(String)
    features = Column(String) # Stored as comma separated or JSON string
    recommended_for = Column(String)
    is_popular = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)

class SystemLicense(Base):
    __tablename__ = "saas_system_license"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    org_name = Column(String)
    deployment_id = Column(String)
    license_type = Column(String)
    status = Column(String)
    expiry_date = Column(String)
    user_count = Column(Integer)
    user_limit = Column(Integer)
    doc_count = Column(Integer)
    doc_limit = Column(Integer)
    fingerprint = Column(String)
    last_validated = Column(String)

class CaptchaPolicy(Base):
    __tablename__ = "captcha_policies"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    captcha_type = Column(String, nullable=False) # Image, reCAPTCHA, None
    is_enabled = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class PasswordPolicy(Base):
    __tablename__ = "password_policies"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    min_length = Column(Integer, default=8)
    require_uppercase = Column(Boolean, default=True)
    require_lowercase = Column(Boolean, default=True)
    require_numbers = Column(Boolean, default=True)
    require_special_chars = Column(Boolean, default=True)
    expiry_days = Column(Integer, default=90)
    is_default = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class LockoutPolicy(Base):
    __tablename__ = "lockout_policies"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    max_failed_attempts = Column(Integer, default=5)
    lockout_duration_mins = Column(Integer, default=30)
    reset_counter_mins = Column(Integer, default=30)
    is_default = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class RegistrationPolicy(Base):
    __tablename__ = "registration_policies"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    allow_self_registration = Column(Boolean, default=False)
    email_verification_required = Column(Boolean, default=True)
    domain_restrictions = Column(String) # Optional
    is_default = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class TenantPolicyAssignment(Base):
    __tablename__ = "tenant_policy_assignments"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    tenant_id = Column(Integer, ForeignKey("DMS.saas_tenants.id"), unique=True)
    captcha_policy_id = Column(Integer, ForeignKey("DMS.captcha_policies.id"), nullable=True)
    password_policy_id = Column(Integer, ForeignKey("DMS.password_policies.id"), nullable=True)
    lockout_policy_id = Column(Integer, ForeignKey("DMS.lockout_policies.id"), nullable=True)
    registration_policy_id = Column(Integer, ForeignKey("DMS.registration_policies.id"), nullable=True)

class DocumentMaster(Base):
    __tablename__ = "document_master"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False) # e.g., "Birth Certificate"
    department = Column(String)
    category = Column(String) # HR, Finance, Legal, etc.
    doc_type = Column(String) # Public, Internal, Confidential...
    description = Column(String)
    custom_fields = Column(String) # For dynamic form builder fields (JSON format stored as string)
    created_by = Column(String, default="SYSTEM")
    modified_by = Column(String, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())

class TenantFormAssignment(Base):
    __tablename__ = "tenant_form_assignments"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    tenant_id = Column(Integer, ForeignKey("DMS.saas_tenants.id", ondelete="CASCADE"), nullable=False)
    form_id = Column(Integer, ForeignKey("DMS.document_master.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class WorkflowTemplate(Base):
    __tablename__ = "saas_workflow_templates"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    description = Column(String)
    trigger_type = Column(String) # Approval, Sharing
    module_type = Column(String)  # Forms, Scanned Docs, etc.
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class WorkflowTemplateStep(Base):
    __tablename__ = "saas_workflow_template_steps"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    template_id = Column(Integer, ForeignKey("DMS.saas_workflow_templates.id", ondelete="CASCADE"))
    step_name = Column(String, nullable=False)
    step_order = Column(Integer, nullable=False)
    actions = Column(String) # JSON configuration
    assigned_role = Column(String) # Template role (e.g., 'DEPARTMENT_ADMIN')

class Workflow(Base):
    __tablename__ = "workflows"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    description = Column(String)
    trigger_type = Column(String)
    module_type = Column(String)
    tenant_id = Column(Integer, ForeignKey("DMS.saas_tenants.id"))
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class WorkflowStep(Base):
    __tablename__ = "workflow_steps"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    workflow_id = Column(Integer, ForeignKey("DMS.workflows.id", ondelete="CASCADE"))
    step_name = Column(String, nullable=False)
    step_order = Column(Integer, nullable=False)
    assigned_role = Column(String)
    actions = Column(String)

# --- Operational Data Models (Existing in DB) ---

class PhysicalBox(Base):
    __tablename__ = "physical_boxes"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    box_code = Column(String(100))
    location = Column(String(255))
    custodian = Column(String(255))
    description = Column(String)
    status = Column(String(50))
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class QRRegistry(Base):
    __tablename__ = "qr_registry"
    __table_args__ = {"schema": "DMS"}

    qr_id = Column(String(50), primary_key=True)
    entity_type = Column(String(50))
    entity_id = Column(Integer)
    document_type = Column(String(100))
    department = Column(String(255))
    box_id = Column(Integer)
    status = Column(String(50))
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class QRScanLog(Base):
    __tablename__ = "qr_scan_logs"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    doc_id = Column(Integer)
    user_email = Column(String(255))
    user_agent = Column(String)
    ip_address = Column(String(50))
    scanned_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    qr_id = Column(String(50))
    status = Column(String(50), default="SUCCESS") # SUCCESS or FAILURE

# --- Global Configuration Models (New) ---

class QRCodeConfig(Base):
    __tablename__ = "saas_qr_configs"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    format = Column(String, default="QR_CODE")
    redirect_url_pattern = Column(String)
    content_structure = Column(String)
    label_template = Column(String)

class QRSecurityRule(Base):
    __tablename__ = "saas_qr_security_rules"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    login_required = Column(Boolean, default=True)
    role_based_validation = Column(Boolean, default=True)
    token_expiry_minutes = Column(Integer, default=60)
    disable_archived_access = Column(Boolean, default=True)

class QRMasterData(Base):
    __tablename__ = "saas_qr_master_data"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    qr_type = Column(String, default="Document")
    status_rules = Column(String)
    label_type = Column(String)
    printable_label_format = Column(String)
    department_policy = Column(String)

class BoxTrackingConfig(Base):
    __tablename__ = "saas_box_tracking_configs"
    __table_args__ = {"schema": "DMS"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    box_qr_generation_rules = Column(String)
    box_code_format = Column(String)
    box_to_doc_mapping_policy = Column(String)
    location_tracking_rules = Column(String)
