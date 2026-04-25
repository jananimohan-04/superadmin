import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

const logs = [
  { id: 1, action: "Tenant Created", tenant: "Revenue Authority", user: "Super Admin", date: "2025-01-15 14:32", type: "create" },
  { id: 2, action: "Plan Changed to Enterprise", tenant: "Dept. of Education", user: "Super Admin", date: "2025-01-15 12:15", type: "update" },
  { id: 3, action: "Feature Disabled: AI Features", tenant: "Health Services", user: "Super Admin", date: "2025-01-14 18:45", type: "update" },
  { id: 4, action: "Tenant Suspended", tenant: "Transport Dept.", user: "Super Admin", date: "2025-01-14 10:22", type: "delete" },
  { id: 5, action: "Storage Limit Increased", tenant: "Agriculture Board", user: "Super Admin", date: "2025-01-13 16:08", type: "update" },
  { id: 6, action: "New Admin User Created", tenant: "Finance Ministry", user: "Super Admin", date: "2025-01-13 09:30", type: "create" },
  { id: 7, action: "OCR Limit Reset", tenant: "Water Resources", user: "System", date: "2025-01-12 00:00", type: "system" },
  { id: 8, action: "Backup Completed", tenant: "All", user: "System", date: "2025-01-11 03:00", type: "system" },
];

const typeColors: Record<string, string> = {
  create: "bg-success text-success-foreground",
  update: "bg-info text-info-foreground",
  delete: "bg-destructive text-destructive-foreground",
  system: "bg-muted text-muted-foreground",
};

export default function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = logs.filter((log) => {
    const matchSearch = log.action.toLowerCase().includes(search.toLowerCase()) || log.tenant.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || log.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Audit Logs</h1>
        <p className="page-subtitle">Platform-level activity tracking</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Action Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="table-header-cell">Action</TableHead>
                <TableHead className="table-header-cell">Tenant</TableHead>
                <TableHead className="table-header-cell">User</TableHead>
                <TableHead className="table-header-cell">Date</TableHead>
                <TableHead className="table-header-cell">Type</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.action}</TableCell>
                  <TableCell className="text-muted-foreground">{log.tenant}</TableCell>
                  <TableCell className="text-muted-foreground">{log.user}</TableCell>
                  <TableCell className="text-muted-foreground">{log.date}</TableCell>
                  <TableCell>
                    <Badge className={`text-[11px] border-0 ${typeColors[log.type]}`}>
                      {log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
