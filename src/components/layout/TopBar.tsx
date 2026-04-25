import { Bell, Search, ChevronDown, UserCircle, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

export function TopBar() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id") || "admin@govvault.ga.gov";
  
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user_id");
    navigate("/login");
  };

  const getInitials = (id: string) => {
    return id.substring(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-6">
      {/* Search */}
      <div className="relative w-full max-w-md hidden sm:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tenants, plans, users..."
          className="pl-9 bg-secondary border-0 focus-visible:ring-1 focus-visible:ring-primary"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-secondary transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
        </button>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary transition-colors">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 border border-primary/30">
                <span className="text-xs font-semibold text-primary">{getInitials(userId)}</span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-foreground">Super Admin</p>
                <p className="text-[11px] text-muted-foreground truncate max-w-[120px]">{userId}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-card border-border shadow-xl">
            <div className="px-3 py-2 border-b border-border/50">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Identified As</p>
              <p className="text-sm font-semibold truncate">{userId}</p>
            </div>
            <DropdownMenuItem className="py-2.5 cursor-pointer">
              <UserCircle className="mr-2 h-4 w-4" />
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="text-destructive focus:bg-destructive/10 focus:text-destructive py-2.5 cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
