import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminLayout } from "@/components/layout/AdminLayout";
import DashboardPage from "./pages/DashboardPage";
import TenantsPage from "./pages/TenantsPage";
import TenantDetailPage from "./pages/TenantDetailPage";
import TenantUsersPage from "./pages/TenantUsersPage";
import LicensePlansPage from "./pages/LicensePlansPage";
import FeatureManagementPage from "./pages/FeatureManagementPage";
import UsageBillingPage from "./pages/UsageBillingPage";
import ReportsPage from "./pages/ReportsPage";
import SystemSettingsPage from "./pages/SystemSettingsPage";
import AuditLogsPage from "./pages/AuditLogsPage";
import SystemLicencePage from "./pages/SystemLicencePage";
import SecurityPoliciesPage from "./pages/SecurityPoliciesPage";
import FormBuilderPage from "./pages/FormBuilderPage";
import WorkflowTemplatesPage from "./pages/WorkflowTemplatesPage";
import WorkflowAuditPage from "./pages/WorkflowAuditPage";
import QRCodeConfigPage from "./pages/QRCodeConfigPage";
import NotFound from "./pages/NotFound";

import LoginPage from "./pages/LoginPage";

const queryClient = new QueryClient();

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  return isLoggedIn ? <>{children}</> : <Navigate to="/login" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <PrivateRoute>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/tenants" element={<TenantsPage />} />
            <Route path="/tenants/:id" element={<TenantDetailPage />} />
            <Route path="/tenant-users" element={<TenantUsersPage />} />
            <Route path="/license-plans" element={<LicensePlansPage />} />
            <Route path="/features" element={<FeatureManagementPage />} />
            <Route path="/usage" element={<UsageBillingPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SystemSettingsPage />} />
            <Route path="/settings/security" element={<SecurityPoliciesPage />} />
            <Route path="/settings/qr-config" element={<QRCodeConfigPage />} />
            <Route path="/builder/form" element={<FormBuilderPage />} />
            <Route path="/governance/templates" element={<WorkflowTemplatesPage />} />
            <Route path="/governance/audit" element={<WorkflowAuditPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/system-licence" element={<SystemLicencePage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
