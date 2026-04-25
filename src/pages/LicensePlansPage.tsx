import { Check, X, Edit, Plus, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { licenseService, LicenseModel } from "@/services/api";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function LicensePlansPage() {
  const [plans, setPlans] = useState<LicenseModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [newModel, setNewModel] = useState<Partial<LicenseModel>>({
    name: "",
    description: "",
    price: "",
    period: "/year",
    color: "border-t-blue-600",
    features: "",
    recommended_for: "",
    is_popular: false,
    display_order: 0
  });

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const data = await licenseService.getModels();
      setPlans(data);
    } catch (error) {
      toast.error("Failed to load license models");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleAddModel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await licenseService.createModel(newModel);
      toast.success("License model created successfully");
      setIsDialogOpen(false);
      setNewModel({
        name: "",
        description: "",
        price: "",
        period: "/year",
        color: "border-t-blue-600",
        features: "",
        recommended_for: "",
        is_popular: false,
        display_order: plans.length + 1
      });
      fetchPlans();
    } catch (error) {
      toast.error("Failed to create license model");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Syncing license models...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Licence Model Options</h1>
          <p className="page-subtitle">Section 12.3 - Define models for government deployments</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Add Model</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleAddModel}>
              <DialogHeader>
                <DialogTitle>Add New Licence Model</DialogTitle>
                <DialogDescription>
                  Create a new pricing tier or licensing contract type.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right text-xs font-bold uppercase">Name</Label>
                  <Input 
                    id="name" 
                    value={newModel.name} 
                    onChange={e => setNewModel({...newModel, name: e.target.value})}
                    className="col-span-3" 
                    placeholder="e.g. Enterprise Plus"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right text-xs font-bold uppercase">Price</Label>
                  <Input 
                    id="price" 
                    value={newModel.price} 
                    onChange={e => setNewModel({...newModel, price: e.target.value})}
                    className="col-span-3" 
                    placeholder="e.g. $4,999"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="period" className="text-right text-xs font-bold uppercase">Period</Label>
                  <Input 
                    id="period" 
                    value={newModel.period} 
                    onChange={e => setNewModel({...newModel, period: e.target.value})}
                    className="col-span-3" 
                    placeholder="e.g. /year or Perpetual"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="desc" className="text-right text-xs font-bold uppercase">Description</Label>
                  <Textarea 
                    id="desc" 
                    value={newModel.description} 
                    onChange={e => setNewModel({...newModel, description: e.target.value})}
                    className="col-span-3" 
                    placeholder="Brief summary of the plan"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="features" className="text-right text-xs font-bold uppercase">Features</Label>
                  <Textarea 
                    id="features" 
                    value={newModel.features} 
                    onChange={e => setNewModel({...newModel, features: e.target.value})}
                    className="col-span-3" 
                    placeholder="Feature list (comma separated)"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="rec" className="text-right text-xs font-bold uppercase">Target</Label>
                  <Input 
                    id="rec" 
                    value={newModel.recommended_for} 
                    onChange={e => setNewModel({...newModel, recommended_for: e.target.value})}
                    className="col-span-3" 
                    placeholder="e.g. For large state deployments"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right text-xs font-bold uppercase">Popular</Label>
                  <div className="col-span-3 flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={newModel.is_popular}
                      onChange={e => setNewModel({...newModel, is_popular: e.target.checked})}
                    />
                    <span className="text-sm text-muted-foreground">Show as "Recommended" badge</span>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Create Model
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className={`relative border-t-4 ${plan.color || 'border-t-slate-400'} bg-card border-border shadow-sm transition-all hover:translate-y-[-4px] hover:shadow-md`}>
            {plan.is_popular && (
              <Badge className="absolute -top-3 right-4 bg-primary text-primary-foreground border-0">Recommended</Badge>
            )}
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Key Capabilities</p>
                {plan.features?.split(',').map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success flex-shrink-0" />
                    <span>{f.trim()}</span>
                  </div>
                ))}
              </div>
              
              {plan.recommended_for && (
                <div className="p-3 bg-secondary/50 rounded-lg border border-border/50">
                  <p className="text-[10px] uppercase font-bold text-primary mb-1">Target Market</p>
                  <p className="text-xs text-muted-foreground">{plan.recommended_for}</p>
                </div>
              )}

              <Button variant="outline" className="w-full gap-2 border-primary/20 hover:bg-primary/5 text-primary">
                <Edit className="h-4 w-4" /> Configure Model
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
