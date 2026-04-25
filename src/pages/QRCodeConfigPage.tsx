import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  QrCode, Shield, Database, Box, BarChart, Save, FileText, 
  ScanLine, Users, CheckCircle, XCircle, TrendingUp, MapPin 
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart as ReBarChart, Bar, 
  PieChart, Pie, Cell, Legend 
} from "recharts";
import { qrService, QRCodeConfig, QRSecurityRule, QRMasterData, BoxTrackingConfig, QRReportMetrics } from "@/services/api";
import { toast } from "@/hooks/use-toast";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function QRCodeConfigPage() {
  const [config, setConfig] = useState<QRCodeConfig>({
    format: "QR_CODE",
    redirect_url_pattern: "",
    content_structure: "",
    label_template: ""
  });
  
  const [security, setSecurity] = useState<QRSecurityRule>({
    login_required: true,
    role_based_validation: true,
    token_expiry_minutes: 60,
    disable_archived_access: true
  });
  
  const [master, setMaster] = useState<QRMasterData>({
    qr_type: "Document",
    status_rules: "",
    label_type: "",
    printable_label_format: "",
    department_policy: ""
  });
  
  const [boxTracking, setBoxTracking] = useState<BoxTrackingConfig>({
    box_qr_generation_rules: "",
    box_code_format: "",
    box_to_doc_mapping_policy: "",
    location_tracking_rules: ""
  });

  const [reports, setReports] = useState<QRReportMetrics>({
    total_qr_generated: 0,
    document_qr_count: 0,
    box_qr_count: 0,
    total_scans: 0,
    unique_scanners: 0,
    success_count: 0,
    failure_count: 0,
    scans_by_date: [],
    department_stats: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [conf, sec, mast, bt, rep] = await Promise.all([
        qrService.getConfig(),
        qrService.getSecurity(),
        qrService.getMaster(),
        qrService.getBoxTracking(),
        qrService.getReports()
      ]);
      setConfig(conf);
      setSecurity(sec);
      setMaster(mast);
      setBoxTracking(bt);
      setReports(rep);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load QR Configurations", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    try {
      await qrService.updateConfig(config);
      toast({ title: "Success", description: "General settings saved" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to save config", variant: "destructive" });
    }
  };

  const saveSecurity = async () => {
    try {
      await qrService.updateSecurity(security);
      toast({ title: "Success", description: "Security settings saved" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to save security settings", variant: "destructive" });
    }
  };

  const saveMaster = async () => {
    try {
      await qrService.updateMaster(master);
      toast({ title: "Success", description: "Master data saved" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to save master data", variant: "destructive" });
    }
  };

  const saveBoxTracking = async () => {
    try {
      await qrService.updateBoxTracking(boxTracking);
      toast({ title: "Success", description: "Box integration settings saved" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to save Box Tracking settings", variant: "destructive" });
    }
  };

  const distributionData = [
    { name: 'Documents', value: reports.document_qr_count },
    { name: 'Boxes', value: reports.box_qr_count },
  ];

  if (loading) {
    return (
      <div className="p-8 flex flex-col justify-center items-center h-48 gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <div className="text-muted-foreground animate-pulse">Synchronizing governance schemas...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">QR Code Configuration</h1>
          <p className="text-muted-foreground mt-1">Central governance console for the GovVault QR ecosystem.</p>
        </div>
        <Button onClick={loadData} variant="outline" size="sm" className="gap-2">
          <TrendingUp size={14} /> Refresh Analytics
        </Button>
      </div>

      <Tabs defaultValue="report" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-xl flex flex-wrap gap-2 h-auto w-fit">
          <TabsTrigger value="report" className="rounded-lg gap-2"><BarChart size={16} /> Dashboard</TabsTrigger>
          <TabsTrigger value="general" className="rounded-lg gap-2"><QrCode size={16} /> Config Master</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg gap-2"><Shield size={16} /> Security</TabsTrigger>
          <TabsTrigger value="master" className="rounded-lg gap-2"><Database size={16} /> Master Data</TabsTrigger>
          <TabsTrigger value="box" className="rounded-lg gap-2"><Box size={16} /> Box Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="report" className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card border-none shadow-sm overflow-hidden relative">
               <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
               <CardContent className="pt-6">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-sm font-medium text-muted-foreground">Total Generated</p>
                     <h3 className="text-2xl font-bold mt-1">{reports.total_qr_generated}</h3>
                   </div>
                   <div className="p-2 bg-blue-500/10 rounded-lg">
                     <QrCode className="h-5 w-5 text-blue-500" />
                   </div>
                 </div>
               </CardContent>
            </Card>

            <Card className="bg-card border-none shadow-sm overflow-hidden relative">
               <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
               <CardContent className="pt-6">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-sm font-medium text-muted-foreground">Successful Scans</p>
                     <h3 className="text-2xl font-bold mt-1 text-green-600">{reports.success_count}</h3>
                   </div>
                   <div className="p-2 bg-green-500/10 rounded-lg">
                     <CheckCircle className="h-5 w-5 text-green-500" />
                   </div>
                 </div>
               </CardContent>
            </Card>

            <Card className="bg-card border-none shadow-sm overflow-hidden relative">
               <div className="absolute top-0 left-0 w-1 h-full bg-red-500" />
               <CardContent className="pt-6">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-sm font-medium text-muted-foreground">Unauthorized Attempts</p>
                     <h3 className="text-2xl font-bold mt-1 text-red-600">{reports.failure_count}</h3>
                   </div>
                   <div className="p-2 bg-red-500/10 rounded-lg">
                     <XCircle className="h-5 w-5 text-red-500" />
                   </div>
                 </div>
               </CardContent>
            </Card>

            <Card className="bg-card border-none shadow-sm overflow-hidden relative">
               <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
               <CardContent className="pt-6">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-sm font-medium text-muted-foreground">Active Auditors</p>
                     <h3 className="text-2xl font-bold mt-1">{reports.unique_scanners}</h3>
                   </div>
                   <div className="p-2 bg-purple-500/10 rounded-lg">
                     <Users className="h-5 w-5 text-purple-500" />
                   </div>
                 </div>
               </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Scan Activity Line Chart */}
            <Card className="lg:col-span-2 border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ScanLine className="h-5 w-5 text-primary" /> Scan Frequency (Last 30 Days)
                </CardTitle>
                <CardDescription>System-wide scan hits aggregated by date.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={reports.scans_by_date}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="date" tick={{fontSize: 10}} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                    <YAxis tick={{fontSize: 10}} />
                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                    <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Entity Distribution Pie Chart */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Record Distribution</CardTitle>
                <CardDescription>Documents vs. Boxes</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Department Usage Bar Chart */}
            <Card className="lg:col-span-3 border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" /> Departmental Usage
                </CardTitle>
                <CardDescription>Total QR codes assigned per organizational unit.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ReBarChart data={reports.department_stats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="department" tick={{fontSize: 10}} />
                    <YAxis tick={{fontSize: 10}} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                  </ReBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="general">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Global Generator Settings</CardTitle>
              <CardDescription>Universal parameters for QR fabrication.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">QR Redirect URL Pattern</Label>
                  <Input 
                    value={config.redirect_url_pattern} 
                    onChange={e => setConfig({...config, redirect_url_pattern: e.target.value})} 
                    placeholder="https://dms.govvault.gov/qr/{qr_id}"
                    className="bg-muted/30"
                  />
                  <p className="text-[10px] text-muted-foreground">Use {'{qr_id}'} as a placeholder for the unique reference.</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">QR Code Format</Label>
                  <Input 
                    value={config.format} 
                    onChange={e => setConfig({...config, format: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Secure Content Structure</Label>
                  <Input 
                    value={config.content_structure} 
                    onChange={e => setConfig({...config, content_structure: e.target.value})} 
                    placeholder="e.g. DOC-XXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Printable Label Template (CSS Ref)</Label>
                  <Input 
                    value={config.label_template} 
                    onChange={e => setConfig({...config, label_template: e.target.value})} 
                    placeholder="STANDARD_THERMAL_80mm"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={saveConfig} className="gap-2"><Save size={16} /> Update Config</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>QR Security Policies</CardTitle>
              <CardDescription>Global enforcement rules for QR scan validation hits.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4 border rounded-lg p-6 bg-muted/10">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">MFA Authentication Required</Label>
                    <p className="text-sm text-muted-foreground">Force users to verify identity before document preview.</p>
                  </div>
                  <Switch checked={security.login_required} onCheckedChange={c => setSecurity({...security, login_required: c})} />
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Role-Based Interconnect Validation</Label>
                    <p className="text-sm text-muted-foreground">Ensure scanner role matches artifact security level.</p>
                  </div>
                  <Switch checked={security.role_based_validation} onCheckedChange={c => setSecurity({...security, role_based_validation: c})} />
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Block Archived Record Access</Label>
                    <p className="text-sm text-muted-foreground">Scanned codes for archived boxes will return a 403 error.</p>
                  </div>
                  <Switch checked={security.disable_archived_access} onCheckedChange={c => setSecurity({...security, disable_archived_access: c})} />
                </div>
                <div className="pt-4 max-w-[200px]">
                  <Label className="text-sm font-semibold">Token Expiry (Minutes)</Label>
                  <Input 
                    type="number" 
                    value={security.token_expiry_minutes} 
                    onChange={e => setSecurity({...security, token_expiry_minutes: parseInt(e.target.value) || 0})}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={saveSecurity} className="gap-2" variant="destructive"><Save size={16} /> Deploy Policies</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="master">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Master Data Management</CardTitle>
              <CardDescription>System-wide identifiers for classification.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border rounded-xl space-y-3">
                  <Label className="flex items-center gap-2 font-bold"><Database className="h-4 w-4 text-blue-500" /> QR & Label Types</Label>
                  <div className="space-y-2">
                    <Label className="text-xs">Classification Model</Label>
                    <Input value={master.qr_type} onChange={e => setMaster({...master, qr_type: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Stock Label Format</Label>
                    <Input value={master.label_type} onChange={e => setMaster({...master, label_type: e.target.value})} />
                  </div>
                </div>

                <div className="p-4 border rounded-xl space-y-3">
                  <Label className="flex items-center gap-2 font-bold"><TrendingUp className="h-4 w-4 text-green-500" /> Rules & Overrides</Label>
                  <div className="space-y-2">
                    <Label className="text-xs">Physical Lifecycle Statuses</Label>
                    <Input value={master.status_rules} onChange={e => setMaster({...master, status_rules: e.target.value})} placeholder="e.g. ACTIVE, ARCHIVED, LOST" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Dept Specific Override Policy</Label>
                    <Input value={master.department_policy} onChange={e => setMaster({...master, department_policy: e.target.value})} placeholder="e.g. { 'HR': 'RESTRICTED' }" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={saveMaster} className="gap-2"><Save size={16} /> Save Master Records</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="box">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Box Tracking Configuration</CardTitle>
              <CardDescription>Physical archival and container tracking logic.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Box Code Masking Pattern</Label>
                  <Input 
                    value={boxTracking.box_code_format} 
                    onChange={e => setBoxTracking({...boxTracking, box_code_format: e.target.value})} 
                    placeholder="BOX-{YYYY}-{SEQUENCE}"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Mapping Enforcement Policy</Label>
                  <Input 
                    value={boxTracking.box_to_doc_mapping_policy} 
                    onChange={e => setBoxTracking({...boxTracking, box_to_doc_mapping_policy: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Location Delta Logging Rule</Label>
                  <Input 
                    value={boxTracking.location_tracking_rules} 
                    onChange={e => setBoxTracking({...boxTracking, location_tracking_rules: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Auto-QR Generation Event</Label>
                  <Input 
                    value={boxTracking.box_qr_generation_rules} 
                    onChange={e => setBoxTracking({...boxTracking, box_qr_generation_rules: e.target.value})} 
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={saveBoxTracking} className="gap-2"><Save size={16} /> Lock Tracking Logic</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
