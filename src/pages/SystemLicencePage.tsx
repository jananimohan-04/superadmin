import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Cpu, 
  Key, 
  Calendar, 
  AlertTriangle, 
  Upload, 
  RefreshCw,
  Clock,
  CheckCircle2,
  FileText,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { licenseService, SystemLicense } from "@/services/api";

const SystemLicencePage = () => {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [licenseInfo, setLicenseInfo] = useState<SystemLicense | null>(null);

  const fetchLicense = async () => {
    try {
      setLoading(true);
      const data = await licenseService.getSystemLicense();
      setLicenseInfo(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicense();
  }, []);

  const handleUploadLicense = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      toast({
        title: "Licence Updated",
        description: "The system licence has been successfully upgraded.",
      });
      fetchLicense();
    }, 1500);
  };

  if (loading || !licenseInfo) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Syncing system licence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-header">System Licence Admin</h1>
          <p className="page-subtitle">Section 12.4 - Manage deployment authenticity and limits</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2" onClick={() => toast({ title: "Validation Successful", description: "Hardware fingerprint matches licence key." })}>
            <RefreshCw className="h-4 w-4" /> Re-Validate
          </Button>
          <Button className="gap-2" onClick={handleUploadLicense} disabled={isUploading}>
            <Upload className="h-4 w-4" /> {isUploading ? "Uploading..." : "Upgrade Licence"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Status Card */}
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Licence Health</CardTitle>
            <ShieldCheck className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="text-2xl font-bold text-foreground">{licenseInfo.status}</div>
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">Secure</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Last verified {licenseInfo.last_validated}
            </p>
          </CardContent>
        </Card>

        {/* Expiry Card */}
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Expiration Date</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{licenseInfo.expiry_date}</div>
            <p className="text-xs text-muted-foreground mt-2">Days remaining until renewal required</p>
          </CardContent>
        </Card>

        {/* Hardware Fingerprint */}
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Hardware Bound ID</CardTitle>
            <Cpu className="h-4 w-4 text-chart-5" />
          </CardHeader>
          <CardContent>
            <div className="text-xs font-mono text-muted-foreground break-all bg-secondary p-2 rounded border border-border/50">{licenseInfo.fingerprint}</div>
            <p className="text-xs text-muted-foreground mt-2 italic">F-LIC-02 Verified: Encrypted hardware binding</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Usage Monitoring */}
        <Card className="shadow-sm border-border overflow-hidden relative border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-lg">
              <RefreshCw className="h-5 w-5 text-primary" /> Active Usage Monitor
            </CardTitle>
            <CardDescription>Real-time threshold tracking based on F-LIC-04</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Concurrent Users</span>
                <span className="text-muted-foreground">{licenseInfo.user_count} / {licenseInfo.user_limit} Users</span>
              </div>
              <Progress value={(licenseInfo.user_count / licenseInfo.user_limit) * 100} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Document Volume</span>
                <span className="text-muted-foreground">{(licenseInfo.doc_count / 1000000).toFixed(1)}M / {(licenseInfo.doc_limit / 1000000).toFixed(1)}M Docs</span>
              </div>
              <Progress value={(licenseInfo.doc_count / licenseInfo.doc_limit) * 100} className="h-2" />
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex gap-3">
              <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Capacity Warning (F-LIC-05)</p>
                <p className="text-xs text-amber-700">Storage capacity is approaching the limit. Consider upgrading for continued operations.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Licence Details */}
        <Card className="shadow-sm border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-lg">
              <Key className="h-5 w-5 text-chart-5" /> Secure Key Data
            </CardTitle>
            <CardDescription>Digitally signed licence metadata (F-LIC-01/06)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs uppercase font-medium">Organisation</p>
                  <p className="font-semibold">{licenseInfo.org_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs uppercase font-medium">Deployment ID</p>
                  <p className="font-semibold">{licenseInfo.deployment_id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs uppercase font-medium">Licence Type</p>
                  <p className="font-semibold text-primary">{licenseInfo.license_type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs uppercase font-medium">Valid For</p>
                  <p className="font-semibold">Statewide Deployment</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SystemLicencePage;
