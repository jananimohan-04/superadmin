import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { 
  tenantService, 
  auditService,
  licenseService,
  governanceService,
  Tenant, 
  Feature,
  AuditLog,
  LicenseModel,
  DocumentForm
} from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Settings2, 
  ShieldCheck,
  History,
  KeyRound,
  Award,
  Check,
  Save,
  Calendar,
  FileBadge,
  FileText,
  GitBranch
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [forms, setForms] = useState<DocumentForm[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [licensePlans, setLicensePlans] = useState<LicenseModel[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Edit State
  const [editForm, setEditForm] = useState({
    name: "",
    admin_name: "",
    admin_email: "",
    contact_number: "",
    address: "",
    license_id: undefined as number | undefined
  });

  const [newLicensePlan, setNewLicensePlan] = useState<number | undefined>();
  const [newLicenseStart, setNewLicenseStart] = useState("");
  const [newLicenseEnd, setNewLicenseEnd] = useState("");

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [tData, fData, foData, lData, lpData] = await Promise.all([
        tenantService.getTenant(id),
        tenantService.getTenantFeatures(id),
        tenantService.getTenantForms(id),
        auditService.getLogs(id),
        licenseService.getModels(),
        governanceService.getTemplates()
      ]);
      setTenant(tData);
      setFeatures(fData);
      setForms(foData);
      setLogs(lData);
      setLicensePlans(lpData);
      setTemplates(tplData);
      
      // Init edit form
      setEditForm({
        name: tData.name,
        admin_name: tData.admin_name || "",
        admin_email: tData.admin_email,
        contact_number: tData.contact_number || "",
        address: tData.address || "",
        license_id: tData.license_id
      });

      setNewLicensePlan(tData.license_id);
      setNewLicenseStart(tData.license_start_date || "");
      setNewLicenseEnd(tData.license_end_date || "");
    } catch (error) {
      toast.error("Failed to load tenant data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleUpdate = async () => {
    if (!id) return;
    try {
        setIsSaving(true);
        await tenantService.updateTenant(id, editForm);
        toast.success("Profile updated successfully");
        setShowEdit(false);
        fetchData();
    } catch (error: any) {
        toast.error(error.message || "Failed to update profile");
    } finally {
        setIsSaving(false);
    }
  };

  const toggleFeature = async (featureId: string, isEnabled: boolean) => {
    if (!id) return;
    try {
      setActionLoading(featureId);
      await tenantService.toggleFeature(id, featureId, isEnabled);
      setFeatures(prev => prev.map(f => f.id === featureId ? { ...f, is_enabled: isEnabled } : f));
      toast.success(`Feature ${isEnabled ? 'enabled' : 'disabled'} successfully`);
      // Refresh logs
      const newLogs = await auditService.getLogs(id);
      setLogs(newLogs);
    } catch (error: any) {
      toast.error(error.message || "Failed to update feature");
    } finally {
      setActionLoading(null);
    }
  };

  const toggleForm = async (formId: number, isAssigned: boolean) => {
    if (!id) return;
    try {
      setActionLoading(`form_${formId}`);
      await tenantService.toggleForm(id, formId, isAssigned);
      setForms(prev => prev.map(f => f.id === formId ? { ...f, is_assigned: isAssigned } : f));
      toast.success(`Form assignment ${isAssigned ? 'enabled' : 'disabled'} successfully`);
      const newLogs = await auditService.getLogs(id);
      setLogs(newLogs);
    } catch (error: any) {
      toast.error(error.message || "Failed to update form assignment");
    } finally {
      setActionLoading(null);
    }
  };

  const updateLicensePlan = async () => {
    if (!id || !tenant) return;
    try {
        setActionLoading("updating_license");
        const payload = {
            name: tenant.name,
            subdomain: tenant.subdomain,
            admin_email: tenant.admin_email,
            admin_name: tenant.admin_name || "",
            contact_number: tenant.contact_number || "",
            address: tenant.address || "",
            license_id: newLicensePlan,
            license_start_date: newLicenseStart || null,
            license_end_date: newLicenseEnd || null
        };
        await tenantService.updateTenant(id, payload);
        toast.success("Licence policy updated successfully");
        fetchData(); 
    } catch (error: any) {
        toast.error(error.message || "Failed to update licence policy");
    } finally {
        setActionLoading(null);
    }
  };

  const handleResetPassword = async () => {
    if (!id) return;
    try {
        await tenantService.resetPassword(id);
        toast.success("Admin password reset triggered. User will be forced to change password on next login.");
        const newLogs = await auditService.getLogs(id);
        setLogs(newLogs);
    } finally {
        setActionLoading(null);
    }
  }

  const handleCloneTemplate = async (templateId: number) => {
    if (!id) return;
    try {
        setActionLoading(`clone_${templateId}`);
        await governanceService.cloneTemplate(templateId, id);
        toast.success("Workflow template cloned to tenant successfully");
        // Refresh features/forms if needed, but cloning creates a new workflow
        // which would be visible in the Operational Application.
    } catch (error: any) {
        toast.error(error.message || "Failed to clone template");
    } finally {
        setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!tenant) return <div>Tenant not found</div>;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
            <Building2 className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{tenant.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <Globe className="h-3.5 w-3.5" />
                <span>{tenant.subdomain}.govvault.ga.gov</span>
              </div>
              <Badge className={`text-[10px] uppercase font-bold px-2 ${tenant.status === "Active" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}`}>
                {tenant.status}
              </Badge>
              {tenant.license_id && (
                <Badge variant="outline" className="text-[10px] ml-1 bg-primary/5 text-primary border-primary/20">
                  {licensePlans.find(l => l.id === tenant.license_id)?.name || "Plan #" + tenant.license_id}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleResetPassword}>
                <KeyRound className="h-4 w-4" /> Reset Admin Password
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowEdit(true)}>
                <Settings2 className="h-4 w-4" /> Edit Profile
            </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Contact Information */}
        <Card className="md:col-span-1 border-none shadow-sm bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Contract Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <FileBadge className="h-4 w-4 text-primary mt-1 shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Active Licence</p>
                <p className="text-sm font-medium">
                  {tenant.license_id 
                    ? licensePlans.find(l => l.id === tenant.license_id)?.name || "Plan #" + tenant.license_id
                    : "Trial / No Plan"
                  }
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-primary mt-1 shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Admin Email</p>
                <p className="text-sm font-medium break-all">{tenant.admin_email}</p>
                <p className="text-xs text-muted-foreground">{tenant.admin_name || 'Department Admin'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-primary mt-1 shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Contact Number</p>
                <p className="text-sm font-medium">{tenant.contact_number || "Not provided"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-primary mt-1 shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Address</p>
                <p className="text-sm font-medium leading-relaxed">{tenant.address || "No address on file"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Tabs */}
        <Card className="md:col-span-2 border-none shadow-sm h-full flex flex-col">
          <Tabs defaultValue="features" className="w-full flex-1 flex flex-col">
            <CardHeader className="pb-0">
                <TabsList className="grid w-full grid-cols-4 max-w-[600px]">
                    <TabsTrigger value="features" className="gap-2">
                        <ShieldCheck className="h-4 w-4" /> Features
                    </TabsTrigger>
                    <TabsTrigger value="forms" className="gap-2">
                        <FileText className="h-4 w-4" /> Forms
                    </TabsTrigger>
                    <TabsTrigger value="workflows" className="gap-2">
                        <GitBranch className="h-4 w-4" /> Workflow
                    </TabsTrigger>
                    <TabsTrigger value="license" className="gap-2">
                        <Award className="h-4 w-4" /> Licence Policy
                    </TabsTrigger>
                    <TabsTrigger value="audit" className="gap-2">
                        <History className="h-4 w-4" /> Activity Logs
                    </TabsTrigger>
                </TabsList>
            </CardHeader>
            <CardContent className="pt-6 flex-1">
                <TabsContent value="features" className="mt-0 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        {features.map((feature) => (
                            <div key={feature.id} className={`flex items-start justify-between p-4 rounded-xl border transition-all ${feature.is_enabled ? 'bg-primary/5 border-primary/20' : 'bg-background hover:border-primary/20'}`}>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-semibold">{feature.name}</p>
                                        <Badge variant="outline" className="text-[9px] uppercase font-mono px-1">
                                            {feature.code}
                                        </Badge>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                                        {feature.description || 'Module for ' + feature.name}
                                    </p>
                                    {feature.status === "Inactive" && (
                                        <Badge variant="destructive" className="text-[8px] h-4 mt-1">Inactive Globally</Badge>
                                    )}
                                </div>
                                <Switch 
                                    checked={feature.is_enabled || false}
                                    disabled={actionLoading === feature.id || feature.status === "Inactive"}
                                    onCheckedChange={(checked) => toggleFeature(feature.id, checked)}
                                />
                            </div>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="forms" className="mt-0 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        {forms.length === 0 ? (
                            <div className="sm:col-span-2 text-center py-10 text-muted-foreground border rounded-xl bg-muted/20 border-dashed">
                                <FileText className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                <p className="text-sm font-medium">No form templates created yet</p>
                                <p className="text-xs">Go to Form Builder to create your first template.</p>
                            </div>
                        ) : (
                            forms.map((form) => (
                                <div key={form.id} className={`flex items-start justify-between p-4 rounded-xl border transition-all ${form.is_assigned ? 'bg-primary/5 border-primary/20' : 'bg-background hover:border-primary/20'}`}>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold">{form.name}</p>
                                            <Badge variant="outline" className="text-[9px] uppercase font-mono px-1">
                                                {form.doc_type || 'TEMPLATE'}
                                            </Badge>
                                        </div>
                                        <p className="text-[11px] text-muted-foreground line-clamp-1">
                                            {form.description || `Form template for ${form.department || 'DMS'}`}
                                        </p>
                                        <div className="flex gap-2 mt-1">
                                            {form.department && <Badge className="text-[8px] h-3.5 bg-muted text-muted-foreground border-0">{form.department}</Badge>}
                                            {form.category && <Badge className="text-[8px] h-3.5 bg-muted text-muted-foreground border-0">{form.category}</Badge>}
                                        </div>
                                    </div>
                                    <Switch 
                                        checked={form.is_assigned || false}
                                        disabled={actionLoading === `form_${form.id}`}
                                        onCheckedChange={(checked) => toggleForm(form.id, checked)}
                                    />
                                </div>
                            ))
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="workflows" className="mt-0 space-y-6">
                    <div className="grid gap-6">
                        {/* Global Feature Toggle */}
                        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-bold flex items-center gap-2">
                                        <ShieldCheck className="text-primary" size={20} />
                                        Workflow Module Governance
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Enable or disable the entire workflow engine for this tenant. This affects all approval and sharing processes.
                                    </p>
                                </div>
                                <Switch 
                                    checked={features.find(f => f.code === 'workflow_module')?.is_enabled || false}
                                    onCheckedChange={(checked) => {
                                        const feature = features.find(f => f.code === 'workflow_module');
                                        if (feature) toggleFeature(feature.id, checked);
                                    }}
                                />
                            </div>
                        </div>

                        {/* Template Assignment */}
                        <div className="space-y-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Global Workflow Templates</h4>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {templates.map((tpl) => (
                                    <div key={tpl.id} className="bg-muted/30 border border-white/5 rounded-xl p-4 flex items-center justify-between hover:border-primary/20 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-background rounded-lg text-primary border border-white/5">
                                                {tpl.trigger_type === 'Approval' ? <ShieldCheck size={16} /> : <GitBranch size={16} />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold">{tpl.name}</p>
                                                <p className="text-[10px] text-muted-foreground line-clamp-1">{tpl.description}</p>
                                            </div>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="opacity-0 group-hover:opacity-100 h-8 text-[10px] font-black uppercase tracking-wider text-primary"
                                            onClick={() => handleCloneTemplate(tpl.id)}
                                            disabled={actionLoading === `clone_${tpl.id}`}
                                        >
                                            {actionLoading === `clone_${tpl.id}` ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                                            Clone to Tenant
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="license" className="mt-0 space-y-6">
                    <Card className="border shadow-none">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <CardTitle className="text-sm font-medium">Current Licence Policy</CardTitle>
                            <CardDescription>The active access tier for this tenant.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            {tenant.license_id ? (
                                <div className="flex flex-col gap-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center text-primary">
                                                <Award className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-lg">{licensePlans.find(l => l.id === tenant.license_id)?.name}</p>
                                                <Badge className="bg-success hover:bg-success text-success-foreground border-0 text-[10px] mt-1 uppercase font-mono px-1">ACTIVE PLAN</Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 mt-2">
                                        <div className="border rounded-md p-3 relative bg-card shadow-sm">
                                            <div className="flex items-center text-muted-foreground gap-1.5 mb-1.5">
                                                <Calendar className="h-3.5 w-3.5" />
                                                <p className="text-[10px] uppercase font-bold tracking-wider">Valid From</p>
                                            </div>
                                            <p className="font-medium text-sm">{tenant.license_start_date || "Not designated"}</p>
                                        </div>
                                        <div className="border rounded-md p-3 relative bg-card shadow-sm">
                                            <div className="flex items-center text-muted-foreground gap-1.5 mb-1.5">
                                                <Calendar className="h-3.5 w-3.5" />
                                                <p className="text-[10px] uppercase font-bold tracking-wider">Valid Until</p>
                                            </div>
                                            <p className="font-medium text-sm">{tenant.license_end_date || "Not designated"}</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-6 text-muted-foreground">
                                    <Award className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                    <p>No active licence policy. Reverted to Free/Trial constraints.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border shadow-none overflow-hidden">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <CardTitle className="text-sm font-medium">Change Licence Policy</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid md:grid-cols-[1fr_auto] gap-6 items-end">
                                <div className="grid gap-4 w-full">
                                    <div className="grid gap-2">
                                        <Label htmlFor="new_license" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Select Policy Plan</Label>
                                        <select 
                                            id="new_license" 
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-medium"
                                            value={newLicensePlan || ""}
                                            onChange={(e) => setNewLicensePlan(e.target.value ? parseInt(e.target.value) : undefined)}
                                        >
                                            <option value="">No Licence (Free / Trial)</option>
                                            {licensePlans.map(plan => (
                                                <option key={plan.id} value={plan.id}>{plan.name} {plan.price ? `(${plan.price})` : ''}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="start_date" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Valid From</Label>
                                            <Input 
                                                id="start_date" 
                                                type="date" 
                                                value={newLicenseStart}
                                                onChange={(e) => setNewLicenseStart(e.target.value)}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="end_date" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Valid Until</Label>
                                            <Input 
                                                id="end_date" 
                                                type="date" 
                                                value={newLicenseEnd}
                                                onChange={(e) => setNewLicenseEnd(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <Button 
                                    className="h-full py-6 px-8 min-w-[150px] shadow-sm gap-2" 
                                    onClick={updateLicensePlan}
                                    disabled={actionLoading === "updating_license"}
                                >
                                    {actionLoading === "updating_license" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                    Apply Updates
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                
                <TabsContent value="audit" className="mt-0">
                    <div className="space-y-4">
                        {logs.length === 0 ? (
                            <div className="text-center py-10 text-muted-foreground">
                                <History className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                <p className="text-sm">No activity recorded yet</p>
                            </div>
                        ) : (
                            <div className="relative border-l-2 border-muted pl-4 ml-2 space-y-6 py-2">
                                {logs.map((log) => (
                                    <div key={log.id} className="relative">
                                        <div className="absolute -left-[25px] top-1.5 h-4 w-4 rounded-full bg-background border-2 border-primary shadow-sm" />
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between gap-4">
                                                <p className="text-sm font-semibold text-foreground">{log.action}</p>
                                                <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase font-mono">
                                                    {new Date(log.created_at).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">{log.details}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="outline" className="text-[9px] py-0">{log.performed_by}</Badge>
                                                {log.entity_type && (
                                                    <span className="text-[9px] text-muted-foreground">Target: {log.entity_type}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>

      {/* Edit Tenant Dialog */}
      <Dialog open={showEdit} onOpenChange={(val) => !isSaving && setShowEdit(val)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Tenant Profile</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit_name">Tenant Name</Label>
              <Input 
                id="edit_name" 
                value={editForm.name}
                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                disabled={isSaving}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_license">Licence Plan</Label>
              <select 
                id="edit_license"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={editForm.license_id || ""}
                onChange={(e) => setEditForm(prev => ({ ...prev, license_id: e.target.value ? parseInt(e.target.value) : undefined }))}
                disabled={isSaving}
              >
                <option value="">Select a Licence Plan</option>
                {licensePlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>{plan.name} {plan.price ? `(${plan.price}${plan.period})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_admin">Admin Name</Label>
              <Input 
                id="edit_admin" 
                value={editForm.admin_name}
                onChange={(e) => setEditForm(prev => ({ ...prev, admin_name: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit_email">Admin Email</Label>
              <Input 
                id="edit_email" 
                type="email"
                value={editForm.admin_email}
                onChange={(e) => setEditForm(prev => ({ ...prev, admin_email: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit_phone">Contact Number</Label>
              <Input 
                id="edit_phone" 
                value={editForm.contact_number}
                onChange={(e) => setEditForm(prev => ({ ...prev, contact_number: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit_address">Address</Label>
              <Input 
                id="edit_address" 
                value={editForm.address}
                onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                disabled={isSaving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEdit(false)} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
