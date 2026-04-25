import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

export default function SystemSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">System Settings</h1>
        <p className="page-subtitle">Platform-wide configuration</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Platform Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Platform Name</Label><Input defaultValue="GA GovVault DMS" /></div>
            <div className="space-y-2"><Label>Platform URL</Label><Input defaultValue="https://admin.govvault.ga.gov" /></div>
            <div className="space-y-2"><Label>Support Email</Label><Input defaultValue="support@govvault.ga.gov" /></div>
            <Button>Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Default Tenant Limits</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Default Storage (GB)</Label><Input type="number" defaultValue="25" /></div>
            <div className="space-y-2"><Label>Default User Limit</Label><Input type="number" defaultValue="50" /></div>
            <div className="space-y-2"><Label>Default OCR Limit (monthly)</Label><Input type="number" defaultValue="2000" /></div>
            <Button>Save Defaults</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Email Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>SMTP Host</Label><Input defaultValue="smtp.govvault.ga.gov" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>SMTP Port</Label><Input defaultValue="587" /></div>
              <div className="space-y-2"><Label>From Email</Label><Input defaultValue="noreply@govvault.ga.gov" /></div>
            </div>
            <Button>Update Email Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Notification Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {["New tenant registration", "Plan upgrades", "Over-usage alerts", "System maintenance", "Security alerts"].map((item) => (
              <div key={item} className="flex items-center justify-between">
                <Label className="text-sm">{item}</Label>
                <Switch defaultChecked />
              </div>
            ))}
            <Button>Save Notifications</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
