import { useQuery } from "@tanstack/react-query";
import { Activity, Shield, Clock, ExternalLink, Filter, Search, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

interface WorkflowAudit {
  id: number;
  instance_id: number;
  tenant_id: number;
  performed_by: str;
  action: str;
  from_state: string | null;
  to_state: string | null;
  comments: string | null;
  created_at: string;
  tenant_name: string;
  module_name: string;
}

const WorkflowAuditPage = () => {
  const { data: logs, isLoading, error } = useQuery({
    queryKey: ["workflow-audit"],
    queryFn: async () => {
      const res = await fetch("/api/governance/workflow-audit");
      if (!res.ok) throw new Error("Failed to fetch audit data");
      return res.json() as Promise<WorkflowAudit[]>;
    },
    refetchInterval: 30000, // Refresh every 30s
  });

  if (isLoading) return <div className="p-8 animate-pulse text-slate-400 font-mono">Real-time flux initializing...</div>;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
            <Activity className="text-primary animate-pulse" />
            System-Wide Workflow Audit
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
            Consolidated monitoring of all document lifecycles and approval actions across the entire SaaS infrastructure. 
            Ensuring SLA compliance and institutional accountability.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-slate-900 border border-white/5 hover:border-primary/50 text-slate-300 px-5 py-2.5 rounded-xl font-bold transition-all text-xs">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Total Actions', value: logs?.length || 0, icon: Activity, color: 'text-primary' },
           { label: 'Avg SLA Speed', value: '2.4 Hrs', icon: Clock, color: 'text-emerald-500' },
           { label: 'Active Instances', value: '42', icon: Shield, color: 'text-amber-500' },
           { label: 'Security Flags', value: '0', icon: AlertCircle, color: 'text-slate-500' }
         ].map((stat, i) => (
           <div key={i} className="bg-slate-900/40 border border-white/5 p-5 rounded-3xl">
              <div className="flex items-center justify-between mb-2">
                <stat.icon size={16} className={stat.color} />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none bg-slate-950 px-2 py-1 rounded">24h Shift</span>
              </div>
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase mt-1">{stat.label}</div>
           </div>
         ))}
      </div>

      {/* Modern Audit Table */}
      <div className="bg-slate-900/20 border border-white/5 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="px-6 py-4 border-b border-white/5 bg-slate-900/40 flex items-center justify-between gap-4">
           <div className="flex-1 relative max-w-sm">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
             <input 
               type="text" 
               placeholder="Search by Tenant or User..."
               className="w-full bg-slate-950/50 border border-white/5 rounded-lg pl-9 pr-4 py-2 text-xs text-white outline-none focus:ring-1 focus:ring-primary/40"
             />
           </div>
           <div className="flex items-center gap-3">
              <button className="p-2 text-slate-500 hover:text-white transition-colors"><Filter size={18} /></button>
           </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-950 text-[10px] font-black uppercase text-slate-500 tracking-widest text-left">
                <th className="px-6 py-4">Tenant</th>
                <th className="px-6 py-4">Actor</th>
                <th className="px-6 py-4">Action Type</th>
                <th className="px-6 py-4">Transition</th>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {logs?.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                     <div className="flex flex-col">
                        <span className="text-xs font-black text-white">{log.tenant_name}</span>
                        <span className="text-[9px] text-slate-500 uppercase tracking-tighter">ID: #{log.tenant_id}</span>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-primary">
                          {log.performed_by.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs font-medium text-slate-300">{log.performed_by}</span>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
                      log.action.toLowerCase().includes('approve') || log.action.toLowerCase().includes('shared')
                        ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                        : log.action.toLowerCase().includes('reject')
                          ? 'bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20'
                          : 'bg-primary/10 text-primary ring-1 ring-primary/20'
                    }`}>
                      {log.action.toLowerCase().includes('approve') && <CheckCircle2 size={10} />}
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500 truncate max-w-[80px]">{log.from_state || 'Draft'}</span>
                      <ChevronRight size={10} className="text-slate-700" />
                      <span className="text-white font-bold">{log.to_state || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                    {format(new Date(log.created_at), "MMM d, HH:mm:ss")}
                  </td>
                  <td className="px-6 py-4 max-w-[200px]">
                    <p className="text-xs text-slate-500 italic truncate" title={log.comments || 'No comments'}>
                      {log.comments || '—'}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {!logs?.length && !isLoading && (
          <div className="py-20 text-center text-slate-600 bg-slate-950/20">
             <Clock size={40} className="mx-auto mb-3 opacity-10" />
             <p className="text-sm font-medium">No workflow events recorded in system history.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowAuditPage;
