import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { AppLayout } from "./components/AppLayout";
import { type Session, useSession } from "./hooks/useSession";
import { LoginPage } from "./pages/LoginPage";
import { AdminAttendance } from "./pages/admin/AdminAttendance";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminDepartments } from "./pages/admin/AdminDepartments";
import { AdminEmployees } from "./pages/admin/AdminEmployees";
import { AdminTickets } from "./pages/admin/AdminTickets";
import { AttendanceHistory } from "./pages/employee/AttendanceHistory";
import { EmployeeDashboard } from "./pages/employee/EmployeeDashboard";
import { EmployeeTickets } from "./pages/employee/EmployeeTickets";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15_000 } },
});

type Page =
  | "login"
  | "employee-dashboard"
  | "attendance-history"
  | "my-tickets"
  | "admin-dashboard"
  | "admin-attendance"
  | "admin-employees"
  | "admin-departments"
  | "admin-tickets";

function getDefaultPage(role: "employee" | "admin"): Page {
  return role === "admin" ? "admin-dashboard" : "employee-dashboard";
}

function AppContent() {
  const { session, login, logout } = useSession();
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    if (!session) return "login";
    return getDefaultPage(session.role);
  });

  const handleLogin = (s: Session) => {
    login(s);
    setCurrentPage(getDefaultPage(s.role));
  };

  const handleLogout = () => {
    logout();
    setCurrentPage("login");
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  if (!session || !session.loggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    if (session.role === "employee") {
      switch (currentPage) {
        case "attendance-history":
          return <AttendanceHistory session={session} />;
        case "my-tickets":
          return <EmployeeTickets session={session} />;
        default:
          return <EmployeeDashboard session={session} />;
      }
    }
    switch (currentPage) {
      case "admin-attendance":
        return <AdminAttendance />;
      case "admin-employees":
        return <AdminEmployees />;
      case "admin-departments":
        return <AdminDepartments />;
      case "admin-tickets":
        return <AdminTickets />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <AppLayout
      session={session}
      currentPage={currentPage}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {renderPage()}
    </AppLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
