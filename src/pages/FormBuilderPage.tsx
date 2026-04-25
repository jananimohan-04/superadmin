import React, { useState, useEffect } from "react";
import { 
  Plus, Edit2, Trash2, Search, Filter, Save, X, GripVertical, FileText, Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { formBuilderService, tenantService, DocumentForm, Tenant } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const DEPARTMENTS = ["HR", "Finance", "Legal", "Welfare", "Revenue", "IT", "Operations"];
const CATEGORIES = ["HR", "Finance", "Legal", "Welfare", "Revenue", "General"];
const DOC_TYPES = ["Public", "Internal", "Confidential", "Restricted"];

interface CustomField {
  id: string;
  name: string;
  type: string;
  required: boolean;
  settings?: {
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    placeholder?: string;
    options?: string; // Comma separated for dropdowns
  };
}

export default function FormBuilderPage() {
  const { toast } = useToast();
  const [forms, setForms] = useState<DocumentForm[]>([]);
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  
  // Filters
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [filterType, setFilterType] = useState("all");

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<DocumentForm | null>(null);

  // Form payload state
  const [formName, setFormName] = useState("");
  const [department, setDepartment] = useState("");
  const [category, setCategory] = useState("");
  const [docType, setDocType] = useState("");
  const [description, setDescription] = useState("");
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  useEffect(() => {
    fetchForms();
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const allTenants = await tenantService.getTenants();
      setTenants(allTenants);
    } catch(e) {}
  };

  const fetchForms = async () => {
    setLoading(true);
    try {
      const data = await formBuilderService.getForms();
      setForms(data);
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch document forms", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBuilder = (form?: DocumentForm) => {
    if (form) {
      setEditingForm(form);
      setFormName(form.name);
      setDepartment(form.department || "");
      setCategory(form.category || "");
      setDocType(form.doc_type || "");
      setDescription(form.description || "");
      try {
        setCustomFields(JSON.parse(form.custom_fields || "[]"));
      } catch (e) {
        setCustomFields([]);
      }
    } else {
      setEditingForm(null);
      setFormName("");
      setDepartment("");
      setCategory("");
      setDocType("");
      setDescription("");
      setCustomFields([]);
    }
    setIsDialogOpen(true);
  };

  const handleAddField = () => {
    setCustomFields([
      ...customFields, 
      { id: Date.now().toString(), name: "New Field", type: "Short Text", required: false, settings: {} }
    ]);
  };

  const updateField = (id: string, key: keyof CustomField, value: any) => {
    setCustomFields(fields => fields.map(f => f.id === id ? { ...f, [key]: value } : f));
  };

  const removeField = (id: string) => {
    setCustomFields(fields => fields.filter(f => f.id !== id));
  };

  const updateFieldSettings = (fieldId: string, key: string, value: any) => {
    setCustomFields(fields => fields.map(f => 
      f.id === fieldId ? { ...f, settings: { ...f.settings, [key]: value } } : f
    ));
  };

  const [expandedSettings, setExpandedSettings] = useState<string | null>(null);

  const toggleSettings = (id: string) => {
    setExpandedSettings(expandedSettings === id ? null : id);
  };

  const handleSaveForm = async () => {
    if (!formName) {
      toast({ title: "Validation Error", description: "Document Name is required", variant: "destructive" });
      return;
    }

    const payload: Partial<DocumentForm> = {
      name: formName,
      department,
      category,
      doc_type: docType,
      description,
      custom_fields: JSON.stringify(customFields)
    };

    try {
      if (editingForm) {
        await formBuilderService.updateForm(editingForm.id, payload);
        toast({ title: "Success", description: "Document Template updated successfully." });
      } else {
        await formBuilderService.createForm(payload);
        toast({ title: "Success", description: "Document Template created successfully." });
      }
      setIsDialogOpen(false);
      fetchForms();
    } catch (e) {
      toast({ title: "Error", description: "Failed to save template.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this form template?")) return;
    try {
      await formBuilderService.deleteForm(id);
      toast({ title: "Success", description: "Form template deleted." });
      fetchForms();
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete form template", variant: "destructive" });
    }
  };

  // Mapping Dialog State
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [assigningForm, setAssigningForm] = useState<DocumentForm | null>(null);
  const [assignedTenantIds, setAssignedTenantIds] = useState<number[]>([]);
  const [savingAssignments, setSavingAssignments] = useState(false);

  const handleOpenAssign = async (form: DocumentForm) => {
    setAssigningForm(form);
    setIsAssignOpen(true);
    try {
      const tIds = await formBuilderService.getFormTenants(form.id);
      setAssignedTenantIds(tIds);
    } catch(e) {
      toast({ title: "Error", description: "Could not load assignments", variant: "destructive" });
    }
  };

  const toggleTenant = (id: number) => {
    setAssignedTenantIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSaveAssignments = async () => {
    if (!assigningForm) return;
    setSavingAssignments(true);
    try {
      await formBuilderService.updateFormTenants(assigningForm.id, assignedTenantIds);
      toast({ title: "Success", description: "Form access updated for tenants" });
      setIsAssignOpen(false);
    } catch(e) {
      toast({ title: "Error", description: "Failed to map tenants", variant: "destructive" });
    } finally {
      setSavingAssignments(false);
    }
  };

  const filteredForms = forms.filter(f => {
    const sMatch = search === "" || f.name.toLowerCase().includes(search.toLowerCase());
    const dMatch = filterDept === "all" || f.department === filterDept;
    const cMatch = filterCat === "all" || f.category === filterCat;
    const tMatch = filterType === "all" || f.doc_type === filterType;
    return sMatch && dMatch && cMatch && tMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Form Builder</h1>
          <p className="text-muted-foreground">Manage dynamic document structures and form templates.</p>
        </div>
        <Button onClick={() => handleOpenBuilder()}><Plus className="mr-2 h-4 w-4" /> Create Form Template</Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Department" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Depts</SelectItem>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              
              <Select value={filterCat} onValueChange={setFilterCat}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {DOC_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Doc Type</TableHead>
                  <TableHead>Custom Fields</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Loading templates...</TableCell></TableRow>
                ) : filteredForms.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">No form templates found. Create one to get started.</TableCell></TableRow>
                ) : (
                  filteredForms.map((form) => {
                    const fieldCount = form.custom_fields ? JSON.parse(form.custom_fields).length : 0;
                    return (
                      <TableRow key={form.id}>
                        <TableCell className="font-medium text-primary flex items-center gap-2">
                          <FileText size={16} className="text-blue-500" />
                          {form.name}
                        </TableCell>
                        <TableCell>{form.department || "-"}</TableCell>
                        <TableCell>{form.category || "-"}</TableCell>
                        <TableCell>
                          {form.doc_type && (
                             <span className="px-2 py-0.5 bg-secondary text-xs rounded-md">{form.doc_type}</span>
                          )}
                        </TableCell>
                        <TableCell>{fieldCount} custom fields</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => handleOpenAssign(form)}>Assign</Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenBuilder(form)}><Edit2 size={14} /></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(form.id)}><Trash2 size={14} /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingForm ? "Edit Form Template" : "Create New Form Template"}</DialogTitle>
            <DialogDescription>Define the dynamic document structure including metadata and custom forms.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="col-span-2 space-y-2">
              <Label>Document Name / Title Template <span className="text-red-500">*</span></Label>
              <Input placeholder="e.g. Birth Certificate, 10th Mark Sheet..." value={formName} onChange={e => setFormName(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Document Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Description of this document template..." value={description} onChange={e => setDescription(e.target.value)} />
            </div>
          </div>

          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Dynamic Form Fields</h3>
              <Button size="sm" variant="outline" onClick={handleAddField}><Plus className="h-4 w-4 mr-2" /> Add Field</Button>
            </div>
            
            <div className="space-y-3">
              {customFields.length === 0 ? (
                <div className="p-6 border border-dashed rounded-lg text-center text-muted-foreground bg-slate-50">
                  No custom fields added yet. The system automatically handles standard fields (File Attachment, Owner, Dates, etc). Add fields here to capture specific domain data.
                </div>
              ) : (
                customFields.map((field, idx) => (
                  <div key={field.id} className="flex flex-col border rounded-lg bg-slate-50 overflow-hidden">
                    <div className="flex gap-3 items-center p-3">
                      <GripVertical className="text-slate-400 cursor-move h-5 w-5" />
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <Input 
                          placeholder="Field Label" 
                          value={field.name} 
                          onChange={e => updateField(field.id, "name", e.target.value)} 
                        />
                        <Select value={field.type} onValueChange={v => {
                          updateField(field.id, "type", v);
                          // Initialize settings if needed
                          if (!field.settings) updateField(field.id, "settings", {});
                        }}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Short Text">Short Text (Single Line)</SelectItem>
                            <SelectItem value="Long Text">Long Text (Text Area)</SelectItem>
                            <SelectItem value="Number">Number</SelectItem>
                            <SelectItem value="Date">Date</SelectItem>
                            <SelectItem value="Yes/No">Yes / No</SelectItem>
                            <SelectItem value="Dropdown">Dropdown</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex items-center gap-4 px-2">
                          <Label className="flex items-center gap-2 cursor-pointer text-sm">
                            <input 
                              type="checkbox" 
                              checked={field.required} 
                              onChange={e => updateField(field.id, "required", e.target.checked)}
                              className="rounded border-slate-300"
                            />
                            Required
                          </Label>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={`h-7 px-2 text-xs gap-1 ${expandedSettings === field.id ? 'bg-primary/10 text-primary' : ''}`}
                            onClick={() => toggleSettings(field.id)}
                          >
                            <Settings className="h-3 w-3" />
                            Settings
                          </Button>
                        </div>
                      </div>
                      <Button size="icon" variant="ghost" className="text-destructive h-8 w-8 hover:bg-red-100" onClick={() => removeField(field.id)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    {expandedSettings === field.id && (
                      <div className="px-11 pb-4 pt-1 border-t bg-white grid grid-cols-3 gap-4 animate-in slide-in-from-top-2 duration-200">
                        {/* Validation Settings based on type */}
                        {(field.type === "Short Text" || field.type === "Long Text") && (
                          <div className="space-y-1.5">
                            <Label className="text-xs">Max Characters</Label>
                            <Input 
                              type="number" 
                              placeholder="e.g. 255" 
                              className="h-8"
                              value={field.settings?.maxLength || ""}
                              onChange={e => updateFieldSettings(field.id, "maxLength", parseInt(e.target.value))}
                            />
                          </div>
                        )}

                        {field.type === "Number" && (
                          <>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Min Value</Label>
                              <Input 
                                type="number" 
                                placeholder="0" 
                                className="h-8"
                                value={field.settings?.minValue ?? ""}
                                onChange={e => updateFieldSettings(field.id, "minValue", parseInt(e.target.value))}
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Max Value</Label>
                              <Input 
                                type="number" 
                                placeholder="100" 
                                className="h-8"
                                value={field.settings?.maxValue ?? ""}
                                onChange={e => updateFieldSettings(field.id, "maxValue", parseInt(e.target.value))}
                              />
                            </div>
                          </>
                        )}

                        {field.type === "Dropdown" && (
                          <div className="col-span-2 space-y-1.5">
                            <Label className="text-xs">Dropdown Options (comma separated)</Label>
                            <Input 
                              placeholder="Option A, Option B, Option C" 
                              className="h-8"
                              value={field.settings?.options || ""}
                              onChange={e => updateFieldSettings(field.id, "options", e.target.value)}
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <Label className="text-xs">Placeholder Text</Label>
                          <Input 
                            placeholder="Hint text for user..." 
                            className="h-8"
                            value={field.settings?.placeholder || ""}
                            onChange={e => updateFieldSettings(field.id, "placeholder", e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <DialogFooter className="mt-6 border-t pt-4">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveForm}><Save className="mr-2 h-4 w-4" /> Save Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Form Access</DialogTitle>
            <DialogDescription>
              Select which Tenants are permitted to access and utilize the <strong>{assigningForm?.name}</strong> document structure.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            {tenants.map(t => {
              const tId = parseInt(t.id);
              return (
                <div key={t.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-slate-50">
                  <Checkbox 
                    id={`tenant-${t.id}`} 
                    checked={assignedTenantIds.includes(tId)}
                    onCheckedChange={() => toggleTenant(tId)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label htmlFor={`tenant-${t.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                      {t.name}
                    </label>
                    <p className="text-xs text-muted-foreground">{t.subdomain}.govvault.ga.gov</p>
                  </div>
                </div>
              );
            })}
            {tenants.length === 0 && (
              <div className="text-center text-muted-foreground p-4">No tenants exist yet.</div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)} disabled={savingAssignments}>Cancel</Button>
            <Button onClick={handleSaveAssignments} disabled={savingAssignments}>
              {savingAssignments ? "Saving..." : "Save Assignments"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
