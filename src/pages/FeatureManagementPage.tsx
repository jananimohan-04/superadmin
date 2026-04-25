import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, Settings2, Power } from "lucide-react";
import { useState, useEffect } from "react";
import { featureService, Feature } from "@/services/api";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function FeatureManagementPage() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Create Feature State
  const [newFeature, setNewFeature] = useState({
    name: "",
    code: "",
    description: "",
  });

  const fetchFeatures = async () => {
    try {
      setLoading(true);
      const data = await featureService.getFeatures();
      setFeatures(data);
    } catch (error) {
      toast.error("Failed to load global features");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
      await featureService.updateFeatureStatus(id, nextStatus);
      toast.success(`Feature ${nextStatus} globally`);
      fetchFeatures();
    } catch (error) {
      toast.error("Failed to update feature status");
    }
  };

  const handleCreateFeature = async () => {
    if (!newFeature.name || !newFeature.code) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      setIsSaving(true);
      await featureService.createFeature(newFeature);
      toast.success("Master feature created successfully");
      setShowCreate(false);
      setNewFeature({ name: "", code: "", description: "" });
      fetchFeatures();
    } catch (error: any) {
      toast.error(error.message || "Failed to create feature");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Feature Management</h1>
          <p className="page-subtitle">Control global feature availability and definitions</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Master Feature
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Syncing features...</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {features.length === 0 ? (
            <div className="col-span-2 text-center py-20 border rounded-lg bg-muted/20">
              <Settings2 className="h-10 w-10 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground">No global features defined yet.</p>
            </div>
          ) : (
            features.map((feature) => (
              <Card key={feature.id} className="hover:border-primary/30 transition-all cursor-default">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{feature.name}</p>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {feature.code}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {feature.description || `Core module for ${feature.name.toLowerCase()} operations.`}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={`text-[10px] border-0 ${feature.status === "Active" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}`}>
                        {feature.status}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 px-2 text-muted-foreground hover:text-primary"
                        onClick={() => handleToggleStatus(feature.id, feature.status)}
                      >
                        <Power className="h-3.5 w-3.5 mr-1" /> 
                        {feature.status === "Active" ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Create Feature Dialog */}
      <Dialog open={showCreate} onOpenChange={(val) => !isSaving && setShowCreate(val)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Master Feature</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="feature_name">Feature Name <span className="text-destructive">*</span></Label>
              <Input 
                id="feature_name" 
                placeholder="e.g., OCR Processing" 
                value={newFeature.name}
                onChange={(e) => setNewFeature(prev => ({ ...prev, name: e.target.value }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="feature_code">Feature Code <span className="text-destructive">*</span></Label>
              <Input 
                id="feature_code" 
                placeholder="e.g., OCR_PROD (No spaces)" 
                value={newFeature.code}
                onChange={(e) => setNewFeature(prev => ({ ...prev, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_") }))}
                disabled={isSaving}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="feature_desc">Description</Label>
              <Input 
                id="feature_desc" 
                placeholder="Briefly explain what this module does" 
                value={newFeature.description}
                onChange={(e) => setNewFeature(prev => ({ ...prev, description: e.target.value }))}
                disabled={isSaving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleCreateFeature} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Feature"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
