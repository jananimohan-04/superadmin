import { useState, useEffect } from "react";
import { tenantService, Tenant } from "@/services/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, KeyRound, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TenantUsersPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await tenantService.getTenants();
      setTenants(data);
    } catch (error) {
      toast.error("Failed to load tenant users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleResetPassword = async (tenantId: string) => {
    try {
      setActionLoading(tenantId);
      await tenantService.resetPassword(tenantId);
      toast.success("Password reset initiated successfully. User will be forced to change password.");
    } catch (error) {
      toast.error("Failed to reset password");
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = tenants.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.admin_email.toLowerCase().includes(search.toLowerCase()) ||
    (t.admin_name && t.admin_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Tenants Users
          </h1>
          <p className="text-muted-foreground mt-1">Manage tenant administrators</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-muted/40 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, email..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-9" 
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px] text-[10px] font-bold uppercase tracking-wider text-muted-foreground">User ID</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Tenant Name</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">User Name</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Admin Email</TableHead>
                  <TableHead className="text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((tenant) => (
                    <TableRow key={tenant.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-mono text-xs text-muted-foreground">#{tenant.id}</TableCell>
                      <TableCell className="font-medium text-sm">{tenant.name}</TableCell>
                      <TableCell className="text-sm">{tenant.admin_name || "Department Admin"}</TableCell>
                      <TableCell className="text-sm">{tenant.admin_email}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Reset Password"
                          disabled={actionLoading === tenant.id}
                          onClick={() => handleResetPassword(tenant.id)}
                          className="hover:text-primary hover:bg-primary/10 h-8 w-8"
                        >
                          {actionLoading === tenant.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <KeyRound className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
