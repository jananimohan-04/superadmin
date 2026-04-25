import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Save, FileText, GitBranch, ShieldCheck, Activity, ChevronRight, Info } from "lucide-react";
import { toast } from "sonner";

interface WorkflowStep {
  step_name: string;
  step_order: number;
  actions: string;
  assigned_role: string;
}

interface WorkflowTemplate {
  id: number;
  name: string;
  description: string;
  trigger_type: string;
  module_type: string;
  is_active: boolean;
  steps: WorkflowStep[];
}

const WorkflowTemplatesPage = () => {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    trigger_type: "Approval",
    module_type: "Forms",
    steps: [
      { step_name: "Initial Review", step_order: 1, actions: '{"approve": "next", "reject": "draft"}', assigned_role: "DEPARTMENT_ADMIN" }
    ]
  });

  const { data: templates, isLoading } = useQuery({
    queryKey: ["workflow-templates"],
    queryFn: async () => {
      const res = await fetch("/api/governance/templates");
      if (!res.ok) throw new Error("Failed to fetch templates");
      return res.json() as Promise<WorkflowTemplate[]>;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (template: typeof newTemplate) => {
      const res = await fetch("/api/governance/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      });
      if (!res.ok) throw new Error("Failed to create template");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-templates"] });
      toast.success("Workflow Template created successfully");
      setIsAdding(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/governance/templates/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete template");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-templates"] });
      toast.success("Template deleted");
    },
  });

  const addStep = () => {
    setNewTemplate({
      ...newTemplate,
      steps: [
        ...newTemplate.steps,
        { step_name: "", step_order: newTemplate.steps.length + 1, actions: "{}", assigned_role: "" }
      ]
    });
  };

  if (isLoading) return <div className="p-8 animate-pulse text-slate-400">Loading templates...</div>;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2">Workflow Templates</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Define global approval and sharing logic. These templates serve as blueprints that can be provisioned into any tenant environment.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-primary/20"
        >
          {isAdding ? "Cancel" : <><Plus size={18} /> Create Template</>}
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-6 shadow-2xl animate-in fade-in slide-in-from-top-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Template Name</label>
              <input
                type="text"
                placeholder="e.g. Standard Citizen Service Approval"
                className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/20 outline-none"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Trigger Type</label>
                <select
                  className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-4 py-3 text-white outline-none"
                  value={newTemplate.trigger_type}
                  onChange={(e) => setNewTemplate({ ...newTemplate, trigger_type: e.target.value })}
                >
                  <option>Approval</option>
                  <option>Sharing</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Module</label>
                <select
                  className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-4 py-3 text-white outline-none"
                  value={newTemplate.module_type}
                  onChange={(e) => setNewTemplate({ ...newTemplate, module_type: e.target.value })}
                >
                  <option>Forms</option>
                  <option>Uploaded Docs</option>
                  <option>Scanned Docs</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Description</label>
            <textarea
              placeholder="Briefly describe the purpose of this workflow..."
              className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-4 py-3 text-white h-24 resize-none outline-none"
              value={newTemplate.description}
              onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <GitBranch size={16} className="text-primary" />
                Workflow Steps Configuration
              </h3>
              <button onClick={addStep} className="text-[10px] font-black uppercase text-primary hover:underline">
                + Add Step
              </button>
            </div>
            
            <div className="space-y-3">
              {newTemplate.steps.map((step, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-3 items-center bg-slate-950/30 p-4 rounded-2xl border border-white/5">
                  <div className="col-span-1 text-center font-black text-slate-600">#{step.step_order}</div>
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Step Name"
                      className="w-full bg-transparent border-b border-white/10 py-1 text-sm outline-none"
                      value={step.step_name}
                      onChange={(e) => {
                        const s = [...newTemplate.steps];
                        s[idx].step_name = e.target.value;
                        setNewTemplate({ ...newTemplate, steps: s });
                      }}
                    />
                  </div>
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Role (e.g. DEPT_HEAD)"
                      className="w-full bg-transparent border-b border-white/10 py-1 text-sm outline-none"
                      value={step.assigned_role}
                      onChange={(e) => {
                        const s = [...newTemplate.steps];
                        s[idx].assigned_role = e.target.value;
                        setNewTemplate({ ...newTemplate, steps: s });
                      }}
                    />
                  </div>
                  <div className="col-span-3 text-right">
                    <button 
                      onClick={() => {
                        const s = [...newTemplate.steps];
                        s.splice(idx, 1);
                        setNewTemplate({ ...newTemplate, steps: s.map((item, i) => ({ ...item, step_order: i + 1 })) });
                      }}
                      className="text-slate-500 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
               onClick={() => createMutation.mutate(newTemplate)}
               disabled={createMutation.isPending || !newTemplate.name}
               className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Save size={18} />
              Save Blueprint
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates?.map((tpl) => (
          <div key={tpl.id} className="group relative bg-slate-900/40 border border-white/5 rounded-3xl p-6 hover:border-primary/30 transition-all shadow-xl hover:shadow-primary/5">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-primary/10 rounded-2xl">
                {tpl.trigger_type === 'Approval' ? <ShieldCheck className="text-primary" size={24} /> : <GitBranch className="text-amber-500" size={24} />}
              </div>
              <div className="flex items-center gap-2">
                 <div className="bg-slate-800 px-3 py-1 rounded-full text-[9px] font-black text-slate-400 uppercase tracking-widest">{tpl.module_type}</div>
                 <button 
                    onClick={() => deleteMutation.mutate(tpl.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-500 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">{tpl.name}</h3>
            <p className="text-slate-500 text-xs leading-relaxed mb-6 line-clamp-2">{tpl.description}</p>
            
            <div className="space-y-3 relative">
               <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-slate-800" />
               {tpl.steps.map((step, i) => (
                 <div key={i} className="flex items-center gap-4 relative z-10 transition-transform group-hover:translate-x-1">
                    <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    </div>
                    <div className="flex-1 bg-slate-950/50 p-3 rounded-xl border border-white/5">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-slate-300">{step.step_name}</span>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">{step.assigned_role}</span>
                      </div>
                    </div>
                 </div>
               ))}
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-slate-500">
               <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <Activity size={12} className="text-emerald-500" />
                    System Active
                  </div>
               </div>
               <button className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-1 hover:gap-2 transition-all">
                  Edit Details <ChevronRight size={14} />
               </button>
            </div>
          </div>
        ))}

        {!templates?.length && !isLoading && (
          <div className="col-span-full py-20 bg-slate-900/30 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-slate-500 italic">
            <FileText size={48} className="mb-4 opacity-10" />
            <p className="text-sm">No workflow blueprints created yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowTemplatesPage;
