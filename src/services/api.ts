const API_URL = import.meta.env.PROD ? "/api" : "http://localhost:8000/api";

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  admin_name?: string;
  admin_email: string;
  contact_number?: string;
  address?: string;
  status: "Active" | "Suspended";
  role?: string;
  force_password_change?: boolean;
  license_id?: number;
  license_start_date?: string;
  license_end_date?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  performed_by: string;
  tenant_id?: string;
  entity_type?: string;
  entity_id?: string;
  details?: string;
  created_at: string;
}

export interface Feature {
  id: string;
  name: string;
  code: string;
  description?: string;
  status: "Active" | "Inactive";
  created_at: string;
  is_enabled?: boolean; // For tenant-specific views
}

export const tenantService = {
  getTenants: async (): Promise<Tenant[]> => {
    const response = await fetch(`${API_URL}/tenants`);
    if (!response.ok) throw new Error("Failed to fetch tenants");
    return response.json();
  },

  getTenant: async (id: string): Promise<Tenant> => {
    const response = await fetch(`${API_URL}/tenants/${id}`);
    if (!response.ok) throw new Error("Failed to fetch tenant");
    return response.json();
  },

  updateTenantStatus: async (id: string, status: string): Promise<void> => {
    const response = await fetch(`${API_URL}/tenants/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error("Failed to update status");
  },

  updateTenant: async (id: string, tenant: Partial<Tenant>): Promise<Tenant> => {
    const response = await fetch(`${API_URL}/tenants/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tenant),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to update tenant");
    }
    return response.json();
  },

  createTenant: async (tenant: Partial<Tenant>): Promise<Tenant> => {
    const response = await fetch(`${API_URL}/tenants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tenant),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to create tenant");
    }
    return response.json();
  },

  resetPassword: async (tenantId: string): Promise<void> => {
    await fetch(`${API_URL}/tenants/${tenantId}/reset-password`, { method: "POST" });
  },

  getTenantFeatures: async (tenantId: string): Promise<Feature[]> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/features`);
    if (!response.ok) throw new Error("Failed to fetch tenant features");
    return response.json();
  },

  toggleFeature: async (tenantId: string, featureId: string, isEnabled: boolean): Promise<void> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/features/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feature_id: featureId, is_enabled: isEnabled }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to toggle feature");
    }
  },

  getTenantForms: async (tenantId: string): Promise<DocumentForm[]> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/forms`);
    if (!response.ok) throw new Error("Failed to fetch tenant forms");
    return response.json();
  },

  toggleForm: async (tenantId: string, formId: number, isAssigned: boolean): Promise<void> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/forms/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ form_id: formId, is_assigned: isAssigned }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to toggle form assignment");
    }
  },
};

export const featureService = {
  getFeatures: async (): Promise<Feature[]> => {
    const response = await fetch(`${API_URL}/features`);
    if (!response.ok) throw new Error("Failed to fetch features");
    return response.json();
  },

  updateFeatureStatus: async (id: string, status: string): Promise<void> => {
    await fetch(`${API_URL}/features/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  },

  createFeature: async (feature: Partial<Feature>): Promise<Feature> => {
    const response = await fetch(`${API_URL}/features`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feature),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to create feature");
    }
    return response.json();
  }
};

export const auditService = {
  getLogs: async (tenantId?: string): Promise<AuditLog[]> => {
    const url = tenantId ? `${API_URL}/audit-logs?tenant_id=${tenantId}` : `${API_URL}/audit-logs`;
    const response = await fetch(url);
    return response.json();
  }
};

export const authService = {
  login: async (userId: string, password: string): Promise<any> => {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Invalid credentials");
    }
    return response.json();
  },
};

export interface LicenseModel {
  id: number;
  name: string;
  description: string;
  price: string;
  period: string;
  color: string;
  features: string;
  recommended_for?: string;
  is_popular: boolean;
  display_order: number;
}

export interface SystemLicense {
  id: number;
  org_name: string;
  deployment_id: string;
  license_type: string;
  status: string;
  expiry_date: string;
  user_count: number;
  user_limit: number;
  doc_count: number;
  doc_limit: number;
  fingerprint: string;
  last_validated: string;
}

export const licenseService = {
  getModels: async (): Promise<LicenseModel[]> => {
    const response = await fetch(`${API_URL}/license/models`);
    if (!response.ok) throw new Error("Failed to fetch license models");
    return response.json();
  },

  getSystemLicense: async (): Promise<SystemLicense> => {
    const response = await fetch(`${API_URL}/license/system`);
    if (!response.ok) throw new Error("Failed to fetch system license");
    return response.json();
  },

  createModel: async (model: Partial<LicenseModel>): Promise<LicenseModel> => {
    const response = await fetch(`${API_URL}/license/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(model),
    });
    if (!response.ok) throw new Error("Failed to create license model");
    return response.json();
  }
};

export interface CaptchaPolicy {
  id: number;
  name: string;
  captcha_type: string;
  is_enabled: boolean;
  is_default: boolean;
  created_at: string;
}

export interface PasswordPolicy {
  id: number;
  name: string;
  min_length: number;
  require_uppercase: boolean;
  require_lowercase: boolean;
  require_numbers: boolean;
  require_special_chars: boolean;
  expiry_days: number;
  is_default: boolean;
  created_at: string;
}

export interface LockoutPolicy {
  id: number;
  name: string;
  max_failed_attempts: number;
  lockout_duration_mins: number;
  reset_counter_mins: number;
  is_default: boolean;
  created_at: string;
}

export interface RegistrationPolicy {
  id: number;
  name: string;
  allow_self_registration: boolean;
  email_verification_required: boolean;
  domain_restrictions?: string;
  is_default: boolean;
  created_at: string;
}

export interface TenantPolicyAssignment {
  id: number;
  tenant_id: number;
  captcha_policy_id?: number;
  password_policy_id?: number;
  lockout_policy_id?: number;
  registration_policy_id?: number;
}

export const policyService = {
  getCaptchaPolicies: async (): Promise<CaptchaPolicy[]> => {
    const response = await fetch(`${API_URL}/policies/captcha`);
    return response.json();
  },
  createCaptchaPolicy: async (policy: Partial<CaptchaPolicy>): Promise<CaptchaPolicy> => {
    const response = await fetch(`${API_URL}/policies/captcha`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policy),
    });
    return response.json();
  },
  deleteCaptchaPolicy: async (id: number): Promise<void> => {
    await fetch(`${API_URL}/policies/captcha/${id}`, { method: "DELETE" });
  },
  setDefaultCaptchaPolicy: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/policies/captcha/${id}/default`, { method: "PATCH" });
    if (!response.ok) throw new Error("Failed to set default");
  },

  getPasswordPolicies: async (): Promise<PasswordPolicy[]> => {
    const response = await fetch(`${API_URL}/policies/password`);
    return response.json();
  },
  createPasswordPolicy: async (policy: Partial<PasswordPolicy>): Promise<PasswordPolicy> => {
    const response = await fetch(`${API_URL}/policies/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policy),
    });
    return response.json();
  },
  deletePasswordPolicy: async (id: number): Promise<void> => {
    await fetch(`${API_URL}/policies/password/${id}`, { method: "DELETE" });
  },
  setDefaultPasswordPolicy: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/policies/password/${id}/default`, { method: "PATCH" });
    if (!response.ok) throw new Error("Failed to set default");
  },

  getLockoutPolicies: async (): Promise<LockoutPolicy[]> => {
    const response = await fetch(`${API_URL}/policies/lockout`);
    return response.json();
  },
  createLockoutPolicy: async (policy: Partial<LockoutPolicy>): Promise<LockoutPolicy> => {
    const response = await fetch(`${API_URL}/policies/lockout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policy),
    });
    return response.json();
  },
  deleteLockoutPolicy: async (id: number): Promise<void> => {
    await fetch(`${API_URL}/policies/lockout/${id}`, { method: "DELETE" });
  },
  setDefaultLockoutPolicy: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/policies/lockout/${id}/default`, { method: "PATCH" });
    if (!response.ok) throw new Error("Failed to set default");
  },

  getRegistrationPolicies: async (): Promise<RegistrationPolicy[]> => {
    const response = await fetch(`${API_URL}/policies/registration`);
    return response.json();
  },
  createRegistrationPolicy: async (policy: Partial<RegistrationPolicy>): Promise<RegistrationPolicy> => {
    const response = await fetch(`${API_URL}/policies/registration`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policy),
    });
    return response.json();
  },
  deleteRegistrationPolicy: async (id: number): Promise<void> => {
    await fetch(`${API_URL}/policies/registration/${id}`, { method: "DELETE" });
  },
  setDefaultRegistrationPolicy: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/policies/registration/${id}/default`, { method: "PATCH" });
    if (!response.ok) throw new Error("Failed to set default");
  },

  getTenantPolicies: async (tenantId: number): Promise<TenantPolicyAssignment> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/policies`);
    return response.json();
  },
  updateTenantPolicies: async (tenantId: number, assignment: Partial<TenantPolicyAssignment>): Promise<TenantPolicyAssignment> => {
    const response = await fetch(`${API_URL}/tenants/${tenantId}/policies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...assignment, tenant_id: tenantId }),
    });
    return response.json();
  },
};

export interface DocumentForm {
  id: number;
  name: string;
  department?: string;
  category?: string;
  doc_type?: string;
  description?: string;
  custom_fields?: string; // JSON string
  created_by?: string;
  modified_by?: string;
  created_at?: string;
  updated_at?: string;
  is_assigned?: boolean;
}

export const formBuilderService = {
  getForms: async (): Promise<DocumentForm[]> => {
    const response = await fetch(`${API_URL}/builder/forms`);
    if (!response.ok) throw new Error("Failed to fetch forms");
    return response.json();
  },

  createForm: async (form: Partial<DocumentForm>): Promise<DocumentForm> => {
    const response = await fetch(`${API_URL}/builder/forms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!response.ok) throw new Error("Failed to create form");
    return response.json();
  },

  updateForm: async (id: number, form: Partial<DocumentForm>): Promise<DocumentForm> => {
    const response = await fetch(`${API_URL}/builder/forms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!response.ok) throw new Error("Failed to update form");
    return response.json();
  },

  deleteForm: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/builder/forms/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Failed to delete form");
  },

  getFormTenants: async (formId: number): Promise<number[]> => {
    const response = await fetch(`${API_URL}/builder/forms/${formId}/tenants`);
    if (!response.ok) throw new Error("Failed to fetch assigned tenants");
    return response.json();
  },

  updateFormTenants: async (formId: number, tenantIds: number[]): Promise<void> => {
    const response = await fetch(`${API_URL}/builder/forms/${formId}/tenants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenant_ids: tenantIds }),
    });
    if (!response.ok) throw new Error("Failed to map tenants");
  }
};

export const governanceService = {
  getTemplates: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/governance/templates`);
    if (!response.ok) throw new Error("Failed to fetch templates");
    return response.json();
  },

  createTemplate: async (template: any): Promise<any> => {
    const response = await fetch(`${API_URL}/governance/templates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(template),
    });
    if (!response.ok) throw new Error("Failed to create template");
    return response.json();
  },

  deleteTemplate: async (id: number): Promise<void> => {
    await fetch(`${API_URL}/governance/templates/${id}`, { method: "DELETE" });
  },

  getWorkflowAudit: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/governance/workflow-audit`);
    if (!response.ok) throw new Error("Failed to fetch workflow audit logs");
    return response.json();
  },

  cloneTemplate: async (templateId: number, tenantId: string): Promise<any> => {
    const response = await fetch(`${API_URL}/governance/templates/${templateId}/clone/${tenantId}`, {
      method: "POST",
    });
    if (!response.ok) throw new Error("Failed to clone template");
    return response.json();
  }
};

export interface QRCodeConfig {
  format: string;
  redirect_url_pattern?: string;
  content_structure?: string;
  label_template?: string;
}

export interface QRSecurityRule {
  login_required: boolean;
  role_based_validation: boolean;
  token_expiry_minutes: number;
  disable_archived_access: boolean;
}

export interface QRMasterData {
  qr_type: string;
  status_rules?: string;
  label_type?: string;
  printable_label_format?: string;
  department_policy?: string;
}

export interface BoxTrackingConfig {
  box_qr_generation_rules?: string;
  box_code_format?: string;
  box_to_doc_mapping_policy?: string;
  location_tracking_rules?: string;
}

export interface QRReportMetrics {
  total_qr_generated: number;
  document_qr_count: number;
  box_qr_count: number;
  total_scans: number;
  unique_scanners: number;
}

export const qrService = {
  getConfig: async (): Promise<QRCodeConfig> => {
    const response = await fetch(`${API_URL}/qr/config`);
    return response.json();
  },
  updateConfig: async (config: QRCodeConfig): Promise<QRCodeConfig> => {
    const response = await fetch(`${API_URL}/qr/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    return response.json();
  },
  getSecurity: async (): Promise<QRSecurityRule> => {
    const response = await fetch(`${API_URL}/qr/security`);
    return response.json();
  },
  updateSecurity: async (sec: QRSecurityRule): Promise<QRSecurityRule> => {
    const response = await fetch(`${API_URL}/qr/security`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sec),
    });
    return response.json();
  },
  getMaster: async (): Promise<QRMasterData> => {
    const response = await fetch(`${API_URL}/qr/master`);
    return response.json();
  },
  updateMaster: async (master: QRMasterData): Promise<QRMasterData> => {
    const response = await fetch(`${API_URL}/qr/master`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(master),
    });
    return response.json();
  },
  getBoxTracking: async (): Promise<BoxTrackingConfig> => {
    const response = await fetch(`${API_URL}/qr/box-tracking`);
    return response.json();
  },
  updateBoxTracking: async (bt: BoxTrackingConfig): Promise<BoxTrackingConfig> => {
    const response = await fetch(`${API_URL}/qr/box-tracking`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bt),
    });
    return response.json();
  },
  getReports: async (): Promise<QRReportMetrics> => {
    const response = await fetch(`${API_URL}/qr/reports`);
    return response.json();
  }
};
