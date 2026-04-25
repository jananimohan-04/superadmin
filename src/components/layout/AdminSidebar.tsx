import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  ToggleRight,
  FileText,
  LogOut,
  UserCircle,
  ChevronLeft,
  ChevronDown,
  Menu,
  ShieldCheck,
  Key,
  Users,
  Settings,
  Scan,
  Bell,
  History,
  Wrench,
  Settings2,
  Server
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

const menuItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { 
    title: "Tenant Management", 
    icon: Building2,
    children: [
      { title: "Tenants", path: "/tenants" },
      { title: "Tenants User", path: "/tenant-users" },
    ]
  },
  { title: "Feature Management", path: "/features", icon: ToggleRight },
  { 
    title: "Master Settings", 
    icon: Settings,
    children: [
      { title: "Security Policies", path: "/settings/security" },
      { title: "Default Settings", path: "/settings/default" },
      { title: "UI & Localization", path: "/settings/ui" },
      { title: "Login Settings", path: "/settings/login" },
      { title: "Storage Settings", path: "/settings/storage" },
      { title: "Mail Settings", path: "/settings/mail" },
      { title: "Notification Settings", path: "/settings/notifications" },
      { title: "SaaS Users & Privileges", path: "/settings/saas-users" },
      { title: "Tenant Admin Management", path: "/settings/admin-management" },
      { title: "Bulk Actions", path: "/settings/bulk-actions" },
      { title: "White Label (Branding)", path: "/settings/branding" },
      { title: "Access Control (ACL)", path: "/settings/acl" },
      { title: "Domain Mapping", path: "/settings/domain" },
      { title: "Sharing Settings", path: "/settings/sharing" },
      { title: "Module Settings", path: "/settings/modules" },
      { title: "MFA Settings", path: "/settings/mfa" },
      { title: "QR Code & Box Mgmt", path: "/settings/qr-config" },
    ]
  },
  { title: "User & Access Management", path: "/user-access", icon: Users },
  { 
    title: "License Management", 
    icon: ShieldCheck,
    children: [
      { title: "Licence Models", path: "/license-plans" },
    ]
  },
  {
    title: "Governance",
    icon: ShieldCheck, // Re-using ShieldCheck or Shield if imported
    children: [
      { title: "Workflow Templates", path: "/governance/templates" },
      { title: "Workflow Audit", path: "/governance/audit" },
    ]
  },
  {
    title: "Setting",
    icon: Settings2,
    children: [
      { title: "Scanner", path: "/scanner" },
      { title: "Notifications", path: "/notifications" },
      { title: "Backup & Restore", path: "/setting/backup" },
      { title: "FAQ", path: "/setting/faq" },
      { title: "OCR", path: "/setting/ocr" },
      { title: "Watermark", path: "/setting/watermark" },
    ]
  },
  {
    title: "Builder",
    icon: Wrench,
    children: [
      { title: "Form", path: "/builder/form" },
      { title: "Report", path: "/builder/report" },
    ]
  },
  { title: "Reports", path: "/reports", icon: FileText },
  { title: "Audit Logs", path: "/audit-logs", icon: History },
];

function SidebarItem({ item, collapsed, setCollapsed, location }: any) {
  const [isOpen, setIsOpen] = useState(false);
  
  const hasChildren = !!item.children;
  const isActive = !hasChildren && (location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path)));
  const isChildActive = hasChildren && item.children.some((child: any) => location.pathname === child.path || (child.path !== "/" && location.pathname.startsWith(child.path)));

  useEffect(() => {
    if (isChildActive && !collapsed) {
      setIsOpen(true);
    }
  }, [isChildActive, collapsed]);

  if (hasChildren) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => {
            if (collapsed) setCollapsed(false);
            setIsOpen(!isOpen);
          }}
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            isChildActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          <div className="flex items-center gap-3">
            <item.icon className={cn("h-4 w-4 flex-shrink-0", isChildActive ? "text-sidebar-primary" : "")} />
            {!collapsed && <span>{item.title}</span>}
          </div>
          {!collapsed && (
            <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          )}
        </button>
        {isOpen && !collapsed && (
          <div className="ml-4 pl-3 space-y-1 border-l border-sidebar-border mt-1">
            {item.children.map((child: any) => {
              const childActive = location.pathname === child.path;
              return (
                <NavLink
                  key={child.path}
                  to={child.path}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    childActive
                      ? "bg-sidebar-primary/10 text-sidebar-primary font-semibold"
                      : "text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <span className={cn("w-1.5 h-1.5 rounded-full", childActive ? "bg-sidebar-primary" : "bg-current opacity-50")} />
                  <span>{child.title}</span>
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-sidebar-primary text-sidebar-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      )}
      onClick={() => {
        if (window.innerWidth < 1024) setCollapsed(true);
      }}
    >
      <item.icon className="h-4 w-4 flex-shrink-0" />
      {!collapsed && <span>{item.title}</span>}
    </NavLink>
  );
}

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id") || "admin@govvault.ga.gov";

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user_id");
    navigate("/login");
  };

  return (
    <>
      {/* Mobile overlay */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden rounded-lg bg-card p-2 shadow-md border"
        onClick={() => setCollapsed(!collapsed)}
      >
        <Menu className="h-5 w-5 text-foreground" />
      </button>

      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen flex-col bg-sidebar text-sidebar-foreground transition-all duration-300",
          collapsed ? "w-16 -translate-x-full lg:translate-x-0" : "w-64"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
                <span className="text-sm font-bold text-sidebar-primary-foreground">GV</span>
              </div>
              <div>
                <h1 className="text-sm font-semibold text-sidebar-accent-foreground">GA GovVault</h1>
                <p className="text-[10px] text-sidebar-muted">Super Admin Panel</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {menuItems.map((item, index) => (
            <SidebarItem 
              key={item.title + index} 
              item={item} 
              collapsed={collapsed} 
              setCollapsed={setCollapsed} 
              location={location} 
            />
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-sidebar-border p-3 space-y-1">
          {!collapsed ? (
            <>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
                <UserCircle className="h-5 w-5 text-sidebar-foreground" />
                <div>
                  <p className="text-sm font-medium text-sidebar-accent-foreground">Super Admin</p>
                  <p className="text-[11px] text-sidebar-muted">{userId}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button 
              onClick={handleLogout}
              className="flex w-full items-center justify-center rounded-lg py-2 text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
