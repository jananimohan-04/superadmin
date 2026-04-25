import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, MoreHorizontal, Eye, Edit, Settings, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { tenantService, licenseService, Tenant, LicenseModel } from "@/services/api";
import { toast } from "sonner";

export default function TenantsPage() {
  const [search, setSearch] = useState("");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [licensePlans, setLicensePlans] = useState<LicenseModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Create Tenant State
  const [newTenant, setNewTenant] = useState({
    name: "",
    subdomain: "",
    admin_email: "",
    admin_name: "",
    password: "",
    phone: "",
    address: "",
    license_id: undefined as number | undefined
  });

  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tData, lData] = await Promise.all([
        tenantService.getTenants(),
        licenseService.getModels()
      ]);
      setTenants(tData);
      setLicensePlans(lData);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTenant = async () => {
    if (!newTenant.name || !newTenant.subdomain || !newTenant.admin_email || !newTenant.password) {
      toast.error("Please fill in all required fields (including password)");
      return;
    }

    try {
      setIsSaving(true);
      await tenantService.createTenant({
        name: newTenant.name,
        subdomain: newTenant.subdomain,
        admin_email: newTenant.admin_email,
        admin_name: newTenant.admin_name,
        password: newTenant.password,
        contact_number: newTenant.phone,
        address: newTenant.address,
        license_id: newTenant.license_id
      } as any);
      toast.success("Tenant created successfully");
      setShowCreate(false);
      setNewTenant({ 
        name: "", subdomain: "", admin_email: "", admin_name: "", password: "", phone: "", address: "", 
        license_id: undefined 
      });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to create tenant");
    } finally {
      setIsSaving(false);
    }
  };

  const filtered = tenants.filter((t) => {
    return t.name.toLowerCase().includes(search.toLowerCase()) || 
           t.subdomain.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-header">Tenants</h1>
          <p className="page-subtitle">Manage all registered organizations</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create Tenant
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="Search tenants..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-9" 
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto min-h-[200px]">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="table-header-cell w-[80px]">ID</TableHead>
                    <TableHead className="table-header-cell">Tenant Name</TableHead>
                    <TableHead className="table-header-cell">Subdomain</TableHead>
                    <TableHead className="table-header-cell">Admin Email</TableHead>
                    <TableHead className="table-header-cell">Licence Plan</TableHead>
                    <TableHead className="table-header-cell">Status</TableHead>
                    <TableHead className="table-header-cell text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                        No tenants found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((tenant) => (
                      <TableRow 
                        key={tenant.id} 
                        className="cursor-pointer hover:bg-muted/50" 
                        onClick={() => navigate(`/tenants/${tenant.id}`)}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">#{tenant.id}</TableCell>
                        <TableCell className="font-medium">{tenant.name}</TableCell>
                        <TableCell className="text-muted-foreground">{tenant.subdomain}.govvault.ga.gov</TableCell>
                        <TableCell>{tenant.admin_email}</TableCell>
                        <TableCell>
                          {tenant.license_id ? (
                            <Badge variant="outline" className="text-[10px] border-primary/20 bg-primary/5 text-primary">
                              {licensePlans.find(l => l.id === tenant.license_id)?.name || "Plan #" + tenant.license_id}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">No Plan</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-[11px] border-0 ${tenant.status === "Active" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}`}>
                            {tenant.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/tenants/${tenant.id}`); }}>
                                <Eye className="mr-2 h-4 w-4" /> View
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={async (e) => { 
                                e.stopPropagation(); 
                                try {
                                    const nextStatus = tenant.status === "Active" ? "Suspended" : "Active";
                                    await tenantService.updateTenantStatus(tenant.id, nextStatus);
                                    toast.success(`Tenant ${nextStatus} successfully`);
                                    fetchData();
                                } catch (error) {
                                    toast.error("Failed to update tenant status");
                                }
                              }}>
                                <Settings className="mr-2 h-4 w-4" /> {tenant.status === "Active" ? "Suspend Tenant" : "Activate Tenant"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Simplified Create Tenant Dialog */}
      <Dialog open={showCreate} onOpenChange={(val) => !isSaving && setShowCreate(val)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Tenant</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="grid gap-2">
              <Label htmlFor="name">Tenant Name <span className="text-destructive">*</span></Label>
              <Input 
                id="name" 
                placeholder="e.g., Department of Education" 
                value={newTenant.name}
                onChange={(e) => setNewTenant(prev => ({ ...prev, name: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subdomain">Subdomain <span className="text-destructive">*</span></Label>
              <div className="flex gap-2 items-center">
                <Input 
                  id="subdomain" 
                  placeholder="e.g., edu" 
                  value={newTenant.subdomain}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))}
                  disabled={isSaving}
                />
                <span className="text-xs text-muted-foreground">.govvault.ga.gov</span>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="license">Licence Plan</Label>
              <select 
                id="license"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={newTenant.license_id || ""}
                onChange={(e) => setNewTenant(prev => ({ ...prev, license_id: e.target.value ? parseInt(e.target.value) : undefined }))}
                disabled={isSaving}
              >
                <option value="">Select a Licence Plan</option>
                {licensePlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>{plan.name} {plan.price ? `(${plan.price}${plan.period})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="admin_name">Admin Name</Label>
                <Input 
                  id="admin_name" 
                  placeholder="Full name" 
                  value={newTenant.admin_name}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, admin_name: e.target.value }))}
                  disabled={isSaving}
                />
              </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Admin Email <span className="text-destructive">*</span></Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@dept.gov" 
                  value={newTenant.admin_email}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, admin_email: e.target.value }))}
                  disabled={isSaving}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Contact Number</Label>
                <Input 
                  id="phone" 
                  placeholder="Optional" 
                  value={newTenant.phone}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={isSaving}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password <span className="text-destructive">*</span></Label>
              <Input 
                id="password" 
                type="password"
                placeholder="Set admin password" 
                value={newTenant.password}
                onChange={(e) => setNewTenant(prev => ({ ...prev, password: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                placeholder="Full address (optional)" 
                value={newTenant.address}
                onChange={(e) => setNewTenant(prev => ({ ...prev, address: e.target.value }))}
                disabled={isSaving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleCreateTenant} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Tenant"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
