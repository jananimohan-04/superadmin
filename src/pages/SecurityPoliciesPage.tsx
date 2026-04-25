import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, Lock, Key, UserPlus, Plus, Trash2, Edit2, ShieldCheck, MapPin } from "lucide-react";
import { policyService, tenantService, CaptchaPolicy, PasswordPolicy, LockoutPolicy, RegistrationPolicy, Tenant } from "@/services/api";
import { toast } from "@/hooks/use-toast";

export default function SecurityPoliciesPage() {
  const [captchaPolicies, setCaptchaPolicies] = useState<CaptchaPolicy[]>([]);
  const [passwordPolicies, setPasswordPolicies] = useState<PasswordPolicy[]>([]);
  const [lockoutPolicies, setLockoutPolicies] = useState<LockoutPolicy[]>([]);
  const [registrationPolicies, setRegistrationPolicies] = useState<RegistrationPolicy[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [captcha, password, lockout, registration, allTenants] = await Promise.all([
        policyService.getCaptchaPolicies(),
        policyService.getPasswordPolicies(),
        policyService.getLockoutPolicies(),
        policyService.getRegistrationPolicies(),
        tenantService.getTenants()
      ]);
      setCaptchaPolicies(captcha);
      setPasswordPolicies(password);
      setLockoutPolicies(lockout);
      setRegistrationPolicies(registration);
      setTenants(allTenants);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load policies", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="page-header">Security Policies</h1>
          <p className="page-subtitle">Central management of security rules and tenant assignments</p>
        </div>
      </div>

      <Tabs defaultValue="captcha" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="captcha" className="rounded-lg gap-2"><Shield size={16} /> Captcha</TabsTrigger>
          <TabsTrigger value="password" className="rounded-lg gap-2"><Key size={16} /> Password</TabsTrigger>
          <TabsTrigger value="lockout" className="rounded-lg gap-2"><Lock size={16} /> Account Lockout</TabsTrigger>
          <TabsTrigger value="registration" className="rounded-lg gap-2"><UserPlus size={16} /> Registration</TabsTrigger>
          <TabsTrigger value="assignment" className="rounded-lg gap-2 font-semibold text-primary"><MapPin size={16} /> Policy Assignment</TabsTrigger>
        </TabsList>

        <TabsContent value="captcha">
          <CaptchaPolicyTab policies={captchaPolicies} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="password">
          <PasswordPolicyTab policies={passwordPolicies} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="lockout">
          <LockoutPolicyTab policies={lockoutPolicies} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="registration">
          <RegistrationPolicyTab policies={registrationPolicies} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="assignment">
          <PolicyAssignmentTab 
            tenants={tenants} 
            captchas={captchaPolicies} 
            passwords={passwordPolicies} 
            lockouts={lockoutPolicies} 
            registrations={registrationPolicies} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CaptchaPolicyTab({ policies, onRefresh }: { policies: CaptchaPolicy[], onRefresh: () => void }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", captcha_type: "Image", is_enabled: true });

  const handleCreate = async () => {
    try {
      await policyService.createCaptchaPolicy(formData);
      toast({ title: "Success", description: "Captcha policy created" });
      setIsCreateOpen(false);
      onRefresh();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create policy", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      await policyService.deleteCaptchaPolicy(id);
      onRefresh();
    }
  };

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl">Captcha Policies</CardTitle>
          <CardDescription>Manage your central captcha policy templates</CardDescription>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Create Policy</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Captcha Policy</DialogTitle>
              <DialogDescription>Define a new captcha rule set</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Policy Name</Label>
                <Input placeholder="e.g. Standard Image Captcha" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Captcha Type</Label>
                <Select value={formData.captcha_type} onValueChange={v => setFormData({...formData, captcha_type: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Image">Image</SelectItem>
                    <SelectItem value="reCAPTCHA">reCAPTCHA</SelectItem>
                    <SelectItem value="None">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Switch checked={formData.is_enabled} onCheckedChange={c => setFormData({...formData, is_enabled: c})} />
                <Label>Enable Policy</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {policies.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.captcha_type}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {p.is_enabled ? <span className="text-green-500 flex items-center gap-1"><ShieldCheck size={14} /> Enabled</span> : <span className="text-muted-foreground">Disabled</span>}
                    {p.is_default && <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-semibold">Default</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {!p.is_default && <Button size="sm" variant="outline" className="h-8 text-xs" onClick={async () => { await policyService.setDefaultCaptchaPolicy(p.id); onRefresh(); }}>Set Default</Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {policies.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No policies found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function PasswordPolicyTab({ policies, onRefresh }: { policies: PasswordPolicy[], onRefresh: () => void }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    min_length: 8,
    require_uppercase: true,
    require_lowercase: true,
    require_numbers: true,
    require_special_chars: true,
    expiry_days: 90
  });

  const handleCreate = async () => {
    try {
      await policyService.createPasswordPolicy(formData);
      toast({ title: "Success", description: "Password policy created" });
      setIsCreateOpen(false);
      onRefresh();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create policy", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      await policyService.deletePasswordPolicy(id);
      onRefresh();
    }
  };

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl">Password Policies</CardTitle>
          <CardDescription>Configure security requirements for user passwords</CardDescription>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Create Policy</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Password Policy</DialogTitle>
              <DialogDescription>Set constraints for password complexity</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Policy Name</Label>
                <Input placeholder="e.g. High Security Policy" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Length</Label>
                  <Input type="number" value={formData.min_length} onChange={e => setFormData({...formData, min_length: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <Label>Expiry Days</Label>
                  <Input type="number" value={formData.expiry_days} onChange={e => setFormData({...formData, expiry_days: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="space-y-3 pt-2">
                <Label className="text-sm font-semibold opacity-70">Complexity Requirements</Label>
                <div className="grid grid-cols-2 gap-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="upper" checked={formData.require_uppercase} onCheckedChange={c => setFormData({...formData, require_uppercase: !!c})} />
                    <Label htmlFor="upper">Uppercase</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="lower" checked={formData.require_lowercase} onCheckedChange={c => setFormData({...formData, require_lowercase: !!c})} />
                    <Label htmlFor="lower">Lowercase</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="num" checked={formData.require_numbers} onCheckedChange={c => setFormData({...formData, require_numbers: !!c})} />
                    <Label htmlFor="num">Numbers</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="spec" checked={formData.require_special_chars} onCheckedChange={c => setFormData({...formData, require_special_chars: !!c})} />
                    <Label htmlFor="spec">Special Chars</Label>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Min Length</TableHead>
              <TableHead>Complexity</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {policies.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.min_length}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {p.require_uppercase && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded uppercase font-bold">A-Z</span>}
                    {p.require_lowercase && <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] rounded uppercase font-bold">a-z</span>}
                    {p.require_numbers && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] rounded uppercase font-bold">0-9</span>}
                    {p.require_special_chars && <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] rounded uppercase font-bold">!@#</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {p.expiry_days} days
                    {p.is_default && <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-semibold">Default</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                   <div className="flex justify-end gap-2">
                    {!p.is_default && <Button size="sm" variant="outline" className="h-8 text-xs" onClick={async () => { await policyService.setDefaultPasswordPolicy(p.id); onRefresh(); }}>Set Default</Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {policies.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No policies found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function LockoutPolicyTab({ policies, onRefresh }: { policies: LockoutPolicy[], onRefresh: () => void }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    max_failed_attempts: 5,
    lockout_duration_mins: 30,
    reset_counter_mins: 30
  });

  const handleCreate = async () => {
    try {
      await policyService.createLockoutPolicy(formData);
      toast({ title: "Success", description: "Lockout policy created" });
      setIsCreateOpen(false);
      onRefresh();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create policy", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      await policyService.deleteLockoutPolicy(id);
      onRefresh();
    }
  };

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl">Account Lockout Policies</CardTitle>
          <CardDescription>Define brute-force protection and lockout durations</CardDescription>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Create Policy</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Lockout Policy</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Policy Name</Label>
                <Input placeholder="e.g. Default Lockout" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Max Failed Login Attempts</Label>
                <Input type="number" value={formData.max_failed_attempts} onChange={e => setFormData({...formData, max_failed_attempts: parseInt(e.target.value)})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Lockout Duration (mins)</Label>
                  <Input type="number" value={formData.lockout_duration_mins} onChange={e => setFormData({...formData, lockout_duration_mins: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <Label>Reset Counter After (mins)</Label>
                  <Input type="number" value={formData.reset_counter_mins} onChange={e => setFormData({...formData, reset_counter_mins: parseInt(e.target.value)})} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Max Attempts</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Reset After</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {policies.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.max_failed_attempts} attempts</TableCell>
                <TableCell>{p.lockout_duration_mins} mins</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {p.reset_counter_mins} mins
                    {p.is_default && <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-semibold">Default</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                   <div className="flex justify-end gap-2">
                    {!p.is_default && <Button size="sm" variant="outline" className="h-8 text-xs" onClick={async () => { await policyService.setDefaultLockoutPolicy(p.id); onRefresh(); }}>Set Default</Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
             {policies.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No policies found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function RegistrationPolicyTab({ policies, onRefresh }: { policies: RegistrationPolicy[], onRefresh: () => void }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    allow_self_registration: false,
    email_verification_required: true,
    domain_restrictions: ""
  });

  const handleCreate = async () => {
    try {
      await policyService.createRegistrationPolicy(formData);
      toast({ title: "Success", description: "Registration policy created" });
      setIsCreateOpen(false);
      onRefresh();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create policy", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      await policyService.deleteRegistrationPolicy(id);
      onRefresh();
    }
  };

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl">Account Registration Policies</CardTitle>
          <CardDescription>Control how new users sign up for the platform</CardDescription>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Create Policy</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Registration Policy</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Policy Name</Label>
                <Input placeholder="e.g. Public Registration" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Allow Self Registration</Label>
                <Switch checked={formData.allow_self_registration} onCheckedChange={c => setFormData({...formData, allow_self_registration: c})} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Email Verification Required</Label>
                <Switch checked={formData.email_verification_required} onCheckedChange={c => setFormData({...formData, email_verification_required: c})} />
              </div>
              <div className="space-y-2">
                <Label>Domain Restrictions (comma separated)</Label>
                <Input placeholder="e.g. company.com, gov.io" value={formData.domain_restrictions} onChange={e => setFormData({...formData, domain_restrictions: e.target.value})} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Self-Reg</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead>Domains</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {policies.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.allow_self_registration ? "Yes" : "No"}</TableCell>
                <TableCell>{p.email_verification_required ? "Required" : "Optional"}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1 items-start">
                    <span className="max-w-[200px] truncate">{p.domain_restrictions || "Any"}</span>
                    {p.is_default && <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-semibold">Default</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                   <div className="flex justify-end gap-2">
                    {!p.is_default && <Button size="sm" variant="outline" className="h-8 text-xs" onClick={async () => { await policyService.setDefaultRegistrationPolicy(p.id); onRefresh(); }}>Set Default</Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
             {policies.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No policies found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function PolicyAssignmentTab({ tenants, captchas, passwords, lockouts, registrations }: { tenants: Tenant[], captchas: CaptchaPolicy[], passwords: PasswordPolicy[], lockouts: LockoutPolicy[], registrations: RegistrationPolicy[] }) {
  const [assignments, setAssignments] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const res: any = {};
      for (const t of tenants) {
        try {
          res[t.id] = await policyService.getTenantPolicies(parseInt(t.id));
        } catch (e) {}
      }
      setAssignments(res);
      setLoading(false);
    };
    if (tenants.length > 0) fetchAll();
  }, [tenants]);

  const handleUpdate = async (tenantId: string, field: string, value: any) => {
    const tId = parseInt(tenantId);
    const current = assignments[tenantId] || { tenant_id: tId };
    const updated = { ...current, [field]: value === "none" ? null : parseInt(value) };
    
    try {
      await policyService.updateTenantPolicies(tId, updated);
      setAssignments({ ...assignments, [tenantId]: updated });
      toast({ title: "Updated", description: "Policy assigned successfully" });
    } catch (error) {
       toast({ title: "Error", description: "Failed to update assignment", variant: "destructive" });
    }
  };

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl">Tenant Policy Mapping</CardTitle>
        <CardDescription>Assign specific security policies to individual tenants</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant</TableHead>
              <TableHead>Captcha Policy</TableHead>
              <TableHead>Password Policy</TableHead>
              <TableHead>Lockout Policy</TableHead>
              <TableHead>Registration Policy</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.map(t => (
              <TableRow key={t.id}>
                <TableCell>
                  <div className="font-medium">{t.name}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{t.subdomain}.govvault.ga.gov</div>
                </TableCell>
                <TableCell>
                  <Select value={assignments[t.id]?.captcha_policy_id?.toString() || "none"} onValueChange={v => handleUpdate(t.id, "captcha_policy_id", v)}>
                    <SelectTrigger className="w-[140px] text-xs h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {captchas.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select value={assignments[t.id]?.password_policy_id?.toString() || "none"} onValueChange={v => handleUpdate(t.id, "password_policy_id", v)}>
                    <SelectTrigger className="w-[140px] text-xs h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {passwords.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select value={assignments[t.id]?.lockout_policy_id?.toString() || "none"} onValueChange={v => handleUpdate(t.id, "lockout_policy_id", v)}>
                    <SelectTrigger className="w-[140px] text-xs h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {lockouts.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select value={assignments[t.id]?.registration_policy_id?.toString() || "none"} onValueChange={v => handleUpdate(t.id, "registration_policy_id", v)}>
                    <SelectTrigger className="w-[140px] text-xs h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {registrations.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
