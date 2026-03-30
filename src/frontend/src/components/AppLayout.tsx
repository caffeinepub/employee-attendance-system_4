import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Building2,
  Clock,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Session } from "../hooks/useSession";

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface AppLayoutProps {
  session: Session;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const EMPLOYEE_NAV: NavItem[] = [
  {
    id: "employee-dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard size={18} />,
  },
  { id: "attendance-history", label: "Attendance", icon: <Clock size={18} /> },
  { id: "my-tickets", label: "Support", icon: <Ticket size={18} /> },
];

const ADMIN_NAV: NavItem[] = [
  {
    id: "admin-dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard size={18} />,
  },
  { id: "admin-attendance", label: "Attendance", icon: <Clock size={18} /> },
  { id: "admin-employees", label: "Employees", icon: <Users size={18} /> },
  { id: "admin-departments", label: "Departments", icon: <Layers size={18} /> },
  { id: "admin-tickets", label: "Tickets", icon: <Ticket size={18} /> },
];

export function AppLayout({
  session,
  currentPage,
  onNavigate,
  onLogout,
  children,
}: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = session.role === "admin" ? ADMIN_NAV : EMPLOYEE_NAV;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
          <Building2 size={20} className="text-accent-foreground" />
        </div>
        <div>
          <div className="text-sidebar-foreground font-bold text-base leading-tight">
            AttendEase
          </div>
          <div className="text-sidebar-foreground/60 text-xs">
            {session.role === "admin" ? "Admin Panel" : session.department}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.${item.id.replace(/-/g, "_")}.link`}
            onClick={() => {
              onNavigate(item.id);
              setMobileOpen(false);
            }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              currentPage === item.id
                ? "bg-sidebar-primary/20 text-sidebar-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
            )}
          >
            <span className={currentPage === item.id ? "text-accent" : ""}>
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <span className="text-accent-foreground text-xs font-bold">
              {session.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sidebar-foreground text-sm font-semibold truncate">
              {session.name}
            </div>
            <div className="text-sidebar-foreground/50 text-xs">
              {session.role === "admin" ? "Administrator" : session.empCode}
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          data-ocid="nav.logout.button"
          onClick={onLogout}
          className="w-full justify-start gap-2 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut size={16} />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="hidden lg:flex flex-col w-64 bg-sidebar flex-shrink-0">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed left-0 top-0 h-full w-64 bg-sidebar z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-sidebar border-b border-sidebar-border">
          <button
            type="button"
            data-ocid="nav.mobile_menu.button"
            onClick={() => setMobileOpen(true)}
            className="text-sidebar-foreground p-1"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-accent" />
            <span className="text-sidebar-foreground font-bold text-base">
              AttendEase
            </span>
          </div>
          <div className="ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-sidebar-foreground/70 hover:text-destructive gap-1"
            >
              <LogOut size={15} />
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
