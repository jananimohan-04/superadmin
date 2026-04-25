from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class TenantBase(BaseModel):
    name: str
    subdomain: str
    admin_name: str | None = None
    admin_email: EmailStr
    contact_number: str | None = None
    address: str | None = None
    license_id: int | None = None
    license_start_date: str | None = None
    license_end_date: str | None = None

class TenantCreate(TenantBase):
    password: str  # Password set during creation

class TenantUpdate(BaseModel):
    name: str | None = None
    admin_email: EmailStr | None = None
    admin_name: str | None = None
    contact_number: str | None = None
    address: str | None = None
    license_id: int | None = None
    license_start_date: str | None = None
    license_end_date: str | None = None

class Tenant(TenantBase):
    id: int
    status: str
    role: str | None = "TENANT_ADMIN"
    force_password_change: bool | None = True
    created_at: datetime
    class Config:
        from_attributes = True

class FeatureBase(BaseModel):
    name: str
    code: str
    description: str | None = None
    status: str = "Active"

class FeatureCreate(FeatureBase):
    pass

class Feature(FeatureBase):
    id: int
    is_enabled: bool | None = None
    created_at: datetime
    class Config:
        from_attributes = True

class TenantFeatureToggle(BaseModel):
    feature_id: int
    is_enabled: bool
    limit_value: int | None = None

class StatusToggle(BaseModel):
    status: str

class AuditLog(BaseModel):
    id: int
    action: str
    performed_by: str
    tenant_id: int | None
    entity_type: str | None
    entity_id: int | None
    details: str | None
    created_at: datetime
    class Config:
        from_attributes = True

class TenantWithFeatures(Tenant):
    features: List[Feature]
class SuperAdminLogin(BaseModel):
    user_id: str
    password: str

class LoginResponse(BaseModel):
    message: str
    user_id: str
    status: str

class LicenseModelCreate(BaseModel):
    name: str
    description: str | None = None
    price: str | None = None
    period: str | None = None
    color: str | None = None
    features: str | None = None
    recommended_for: str | None = None
    is_popular: bool = False
    display_order: int = 0

class LicenseModel(LicenseModelCreate):
    id: int
    class Config:
        from_attributes = True

class SystemLicense(BaseModel):
    id: int
    org_name: str | None = None
    deployment_id: str | None = None
    license_type: str | None = None
    status: str | None = None
    expiry_date: str | None = None
    user_count: int | None = None
    user_limit: int | None = None
    doc_count: int | None = None
    doc_limit: int | None = None
    fingerprint: str | None = None
    last_validated: str | None = None
    class Config:
        from_attributes = True

# --- Security Policy Schemas ---

class CaptchaPolicyBase(BaseModel):
    name: str
    captcha_type: str
    is_enabled: bool = True
    is_default: bool = False

class CaptchaPolicyCreate(CaptchaPolicyBase):
    pass

class CaptchaPolicy(CaptchaPolicyBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class PasswordPolicyBase(BaseModel):
    name: str
    min_length: int = 8
    require_uppercase: bool = True
    require_lowercase: bool = True
    require_numbers: bool = True
    require_special_chars: bool = True
    expiry_days: int = 90
    is_default: bool = False

class PasswordPolicyCreate(PasswordPolicyBase):
    pass

class PasswordPolicy(PasswordPolicyBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class LockoutPolicyBase(BaseModel):
    name: str
    max_failed_attempts: int = 5
    lockout_duration_mins: int = 30
    reset_counter_mins: int = 30
    is_default: bool = False

class LockoutPolicyCreate(LockoutPolicyBase):
    pass

class LockoutPolicy(LockoutPolicyBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class RegistrationPolicyBase(BaseModel):
    name: str
    allow_self_registration: bool = False
    email_verification_required: bool = True
    domain_restrictions: str | None = None
    is_default: bool = False

class RegistrationPolicyCreate(RegistrationPolicyBase):
    pass

class RegistrationPolicy(RegistrationPolicyBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class TenantPolicyAssignmentBase(BaseModel):
    tenant_id: int
    captcha_policy_id: int | None = None
    password_policy_id: int | None = None
    lockout_policy_id: int | None = None
    registration_policy_id: int | None = None

class TenantPolicyAssignment(TenantPolicyAssignmentBase):
    id: int
    class Config:
        from_attributes = True

# --- Builder / Document Form Schemas ---

class DocumentMasterBase(BaseModel):
    name: str
    department: str | None = None
    category: str | None = None
    doc_type: str | None = None
    description: str | None = None
    custom_fields: str | None = None

class DocumentMasterCreate(DocumentMasterBase):
    pass

class DocumentMaster(DocumentMasterBase):
    id: int
    created_by: str | None = "SYSTEM"
    modified_by: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
    is_assigned: bool | None = None
    class Config:
        from_attributes = True

class TenantFormToggle(BaseModel):
    form_id: int
    is_assigned: bool

class FormTenantAssignmentUpdate(BaseModel):
    tenant_ids: list[int]

# --- Role & Workflow Schemas ---

class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None
    permissions: Optional[str] = None

class RoleCreate(RoleBase):
    pass

class Role(RoleBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class WorkflowBase(BaseModel):
    name: str
    description: Optional[str] = None
    module: str
    is_active: bool = True

class WorkflowCreate(WorkflowBase):
    pass

class Workflow(WorkflowBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class WorkflowStateBase(BaseModel):
    workflow_id: int
    name: str
    is_editable: bool = True
    is_final: bool = False
    sla_hours: Optional[int] = None

class WorkflowStateCreate(WorkflowStateBase):
    pass

class WorkflowState(WorkflowStateBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class WorkflowTransitionBase(BaseModel):
    workflow_id: int
    from_state_id: Optional[int] = None
    action_name: str
    to_state_id: int
    role_id: int

class WorkflowTransitionCreate(WorkflowTransitionBase):
    pass

class WorkflowTransition(WorkflowTransitionBase):
    id: int
    created_at: datetime
    from_state_name: Optional[str] = None
    to_state_name: Optional[str] = None
    role_name: Optional[str] = None
    class Config:
        from_attributes = True

# --- Superadmin Governance Schemas ---

class WorkflowTemplateStepBase(BaseModel):
    step_name: str
    step_order: int
    actions: Optional[str] = None
    assigned_role: Optional[str] = None

class WorkflowTemplateStep(WorkflowTemplateStepBase):
    id: int
    template_id: int
    class Config:
        from_attributes = True

class WorkflowTemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    trigger_type: str # Approval, Sharing
    module_type: str  # Forms, Scanned Docs, etc.
    is_active: bool = True

class WorkflowTemplateCreate(WorkflowTemplateBase):
    steps: List[WorkflowTemplateStepBase] = []

class WorkflowTemplate(WorkflowTemplateBase):
    id: int
    created_at: datetime
    steps: List[WorkflowTemplateStep] = []
    class Config:
        from_attributes = True

class WorkflowHistoryAudit(BaseModel):
    id: int
    instance_id: int
    tenant_id: int
    performed_by: str
    action: str
    from_state: Optional[str] = None
    to_state: Optional[str] = None
    comments: Optional[str] = None
    created_at: datetime
    # Joined fields
    tenant_name: Optional[str] = None
    module_name: Optional[str] = None
    class Config:
        from_attributes = True

# --- Superadmin QR Configuration Schemas ---

class QRCodeConfigBase(BaseModel):
    format: str = "QR_CODE"
    redirect_url_pattern: Optional[str] = None
    content_structure: Optional[str] = None
    label_template: Optional[str] = None

class QRCodeConfig(QRCodeConfigBase):
    id: int
    class Config:
        from_attributes = True

class QRSecurityRuleBase(BaseModel):
    login_required: bool = True
    role_based_validation: bool = True
    token_expiry_minutes: int = 60
    disable_archived_access: bool = True

class QRSecurityRule(QRSecurityRuleBase):
    id: int
    class Config:
        from_attributes = True

class QRMasterDataBase(BaseModel):
    qr_type: str = "Document"
    status_rules: Optional[str] = None
    label_type: Optional[str] = None
    printable_label_format: Optional[str] = None
    department_policy: Optional[str] = None

class QRMasterData(QRMasterDataBase):
    id: int
    class Config:
        from_attributes = True

class BoxTrackingConfigBase(BaseModel):
    box_qr_generation_rules: Optional[str] = None
    box_code_format: Optional[str] = None
    box_to_doc_mapping_policy: Optional[str] = None
    location_tracking_rules: Optional[str] = None

class BoxTrackingConfig(BoxTrackingConfigBase):
    id: int
    class Config:
        from_attributes = True

class QRReportMetrics(BaseModel):
    total_qr_generated: int
    document_qr_count: int
    box_qr_count: int
    total_scans: int
    unique_scanners: int
    success_count: int
    failure_count: int
    scans_by_date: List[dict] # { "date": "...", "count": ... }
    department_stats: List[dict] # { "department": "...", "count": ... }
