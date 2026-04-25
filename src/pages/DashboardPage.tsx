import { Building2, Users, DollarSign, Activity, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const stats = [
  { title: "Total Tenants", value: "48", change: "+3", trend: "up", icon: Building2, color: "text-primary" },
  { title: "Active Tenants", value: "42", change: "+2", trend: "up", icon: Activity, color: "text-success" },
  { title: "Monthly Revenue", value: "$128,400", change: "+12%", trend: "up", icon: DollarSign, color: "text-chart-3" },
  { title: "Total Users", value: "3,842", change: "+156", trend: "up", icon: Users, color: "text-info" },
];

const tenantGrowth = [
  { month: "Jul", tenants: 28 }, { month: "Aug", tenants: 31 }, { month: "Sep", tenants: 34 },
  { month: "Oct", tenants: 37 }, { month: "Nov", tenants: 41 }, { month: "Dec", tenants: 44 },
  { month: "Jan", tenants: 48 },
];

const revenueData = [
  { month: "Jul", revenue: 78000 }, { month: "Aug", revenue: 85000 }, { month: "Sep", revenue: 92000 },
  { month: "Oct", revenue: 101000 }, { month: "Nov", revenue: 112000 }, { month: "Dec", revenue: 120000 },
  { month: "Jan", revenue: 128400 },
];

const recentActivity = [
  { tenant: "Dept. of Education", action: "Plan upgraded to Enterprise", date: "2 hours ago", status: "success" },
  { tenant: "Revenue Authority", action: "New tenant onboarded", date: "5 hours ago", status: "info" },
  { tenant: "Health Services", action: "OCR limit reached", date: "1 day ago", status: "warning" },
  { tenant: "Transport Dept.", action: "Account suspended", date: "2 days ago", status: "destructive" },
  { tenant: "Agriculture Board", action: "Storage expanded to 50GB", date: "3 days ago", status: "success" },
];

const statusColors: Record<string, string> = {
  success: "bg-success text-success-foreground",
  info: "bg-info text-info-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Dashboard</h1>
        <p className="page-subtitle">Platform overview and key metrics</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="stat-card border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs">
                {stat.trend === "up" ? (
                  <ArrowUpRight className="h-3 w-3 text-success" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-destructive" />
                )}
                <span className="font-medium text-success">{stat.change}</span>
                <span className="text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Tenant Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={tenantGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(214 20% 90%)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Line type="monotone" dataKey="tenants" stroke="hsl(213 56% 44%)" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-chart-3" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(214 20% 90%)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Bar dataKey="revenue" fill="hsl(213 56% 44%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Tenant Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="table-header-cell">Tenant</TableHead>
                <TableHead className="table-header-cell">Action</TableHead>
                <TableHead className="table-header-cell">Time</TableHead>
                <TableHead className="table-header-cell">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivity.map((item, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{item.tenant}</TableCell>
                  <TableCell className="text-muted-foreground">{item.action}</TableCell>
                  <TableCell className="text-muted-foreground">{item.date}</TableCell>
                  <TableCell>
                    <Badge className={`${statusColors[item.status]} border-0 text-[11px]`}>
                      {item.status === "success" ? "Completed" : item.status === "info" ? "New" : item.status === "warning" ? "Alert" : "Action"}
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
