import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

const usageData = [
  { tenant: "Dept. of Education", plan: "Enterprise", revenue: "$3,499", storage: 42, maxStorage: 100, ocr: 3200, maxOcr: 10000, billing: "Paid" },
  { tenant: "Revenue Authority", plan: "Pro", revenue: "$1,299", storage: 28, maxStorage: 50, ocr: 4100, maxOcr: 5000, billing: "Paid" },
  { tenant: "Health Services", plan: "Enterprise", revenue: "$3,499", storage: 65, maxStorage: 100, ocr: 7800, maxOcr: 10000, billing: "Paid" },
  { tenant: "Transport Dept.", plan: "Basic", revenue: "$499", storage: 8, maxStorage: 25, ocr: 500, maxOcr: 2000, billing: "Overdue" },
  { tenant: "Agriculture Board", plan: "Pro", revenue: "$1,299", storage: 22, maxStorage: 50, ocr: 3800, maxOcr: 5000, billing: "Paid" },
  { tenant: "Finance Ministry", plan: "Enterprise", revenue: "$3,499", storage: 85, maxStorage: 100, ocr: 9200, maxOcr: 10000, billing: "Paid" },
];

export default function UsageBillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Usage & Billing</h1>
        <p className="page-subtitle">Monitor tenant resource usage and billing status</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="stat-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total Monthly Revenue</p><p className="text-2xl font-bold">$128,400</p></CardContent></Card>
        <Card className="stat-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Paid Tenants</p><p className="text-2xl font-bold">47 / 48</p></CardContent></Card>
        <Card className="stat-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Overdue Payments</p><p className="text-2xl font-bold text-destructive">1</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Tenant-wise Usage</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="table-header-cell">Tenant</TableHead>
                  <TableHead className="table-header-cell">Plan</TableHead>
                  <TableHead className="table-header-cell">Revenue</TableHead>
                  <TableHead className="table-header-cell">Storage</TableHead>
                  <TableHead className="table-header-cell">OCR Usage</TableHead>
                  <TableHead className="table-header-cell">Billing</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usageData.map((row) => (
                  <TableRow key={row.tenant}>
                    <TableCell className="font-medium">{row.tenant}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-[11px]">{row.plan}</Badge></TableCell>
                    <TableCell>{row.revenue}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Progress value={(row.storage / row.maxStorage) * 100} className="h-1.5 w-24" />
                        <span className="text-xs text-muted-foreground">{row.storage}/{row.maxStorage} GB</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Progress value={(row.ocr / row.maxOcr) * 100} className="h-1.5 w-24" />
                        <span className="text-xs text-muted-foreground">{row.ocr.toLocaleString()}/{row.maxOcr.toLocaleString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 ${row.billing === "Paid" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}`}>
                        {row.billing}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
