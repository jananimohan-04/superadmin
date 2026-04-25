import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const tenantGrowth = [
  { month: "Jul", count: 28 }, { month: "Aug", count: 31 }, { month: "Sep", count: 34 },
  { month: "Oct", count: 37 }, { month: "Nov", count: 41 }, { month: "Dec", count: 44 }, { month: "Jan", count: 48 },
];

const revenueReport = [
  { month: "Jul", revenue: 78000 }, { month: "Aug", revenue: 85000 }, { month: "Sep", revenue: 92000 },
  { month: "Oct", revenue: 101000 }, { month: "Nov", revenue: 112000 }, { month: "Dec", revenue: 120000 }, { month: "Jan", revenue: 128400 },
];

const featureUsage = [
  { feature: "Doc Mgmt", usage: 95 }, { feature: "OCR", usage: 78 }, { feature: "Workflow", usage: 62 },
  { feature: "Forms", usage: 34 }, { feature: "API", usage: 22 }, { feature: "Audit", usage: 88 }, { feature: "AI", usage: 15 },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Reports</h1>
        <p className="page-subtitle">Analytics and platform insights</p>
      </div>

      <Tabs defaultValue="growth">
        <TabsList className="bg-secondary">
          <TabsTrigger value="growth">Tenant Growth</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="features">Feature Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="growth" className="mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Tenant Growth Report</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={tenantGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(214 20% 90%)" }} />
                  <Line type="monotone" dataKey="count" stroke="hsl(213 56% 44%)" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Revenue Report</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={revenueReport}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]} contentStyle={{ borderRadius: "8px", border: "1px solid hsl(214 20% 90%)" }} />
                  <Bar dataKey="revenue" fill="hsl(142 58% 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Feature Usage Across Tenants (%)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={featureUsage} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 12, fill: "hsl(215 12% 52%)" }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(214 20% 90%)" }} />
                  <Bar dataKey="usage" fill="hsl(199 89% 48%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
