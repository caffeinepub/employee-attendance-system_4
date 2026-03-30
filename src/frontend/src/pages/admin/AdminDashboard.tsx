import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Ticket, UserCheck, UserX, Users } from "lucide-react";
import { motion } from "motion/react";
import { Status__2 } from "../../backend.d";
import { useAllTickets, useEmployeesList } from "../../hooks/useQueries";

export function AdminDashboard() {
  const { data: employees, isLoading: empLoading } = useEmployeesList();
  const { data: tickets, isLoading: ticketLoading } = useAllTickets();

  const totalEmployees = employees?.length ?? 0;
  const openTickets =
    tickets?.filter((t) => t.status === Status__2.open).length ?? 0;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const stats = [
    {
      label: "Total Employees",
      value: empLoading ? null : totalEmployees,
      icon: <Users size={22} />,
      color: "bg-blue-50 text-blue-600",
      ocid: "admin.total_employees.card",
    },
    {
      label: "Open Tickets",
      value: ticketLoading ? null : openTickets,
      icon: <Ticket size={22} />,
      color: "bg-amber-50 text-amber-600",
      ocid: "admin.open_tickets.card",
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{today}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat) => (
          <Card key={stat.label} data-ocid={stat.ocid} className="shadow-card">
            <CardContent className="pt-5 pb-5">
              <div
                className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}
              >
                {stat.icon}
              </div>
              {stat.value === null ? (
                <Skeleton className="h-7 w-16 mb-1" />
              ) : (
                <div className="text-2xl font-bold text-foreground">
                  {stat.value}
                </div>
              )}
              <div className="text-xs text-muted-foreground font-medium">
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}

        <AttendanceTodayCards loading={empLoading} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Card className="shadow-card">
          <CardContent className="pt-5">
            <h2 className="font-semibold text-sm mb-3">Recent Open Tickets</h2>
            {ticketLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : !tickets ||
              tickets.filter((t) => t.status === Status__2.open).length ===
                0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">
                No open tickets 🎉
              </p>
            ) : (
              <div className="divide-y">
                {tickets
                  .filter((t) => t.status === Status__2.open)
                  .slice(0, 5)
                  .map((t) => (
                    <div
                      key={t.ticketId}
                      className="py-2.5 flex items-center gap-3"
                    >
                      <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">
                        {t.ticketId}
                      </span>
                      <span className="text-sm text-foreground flex-1 truncate">
                        {t.empName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {t.issueType}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function AttendanceTodayCards({ loading }: { loading: boolean }) {
  return (
    <>
      <Card data-ocid="admin.today_present.card" className="shadow-card">
        <CardContent className="pt-5 pb-5">
          <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center mb-3">
            <UserCheck size={22} />
          </div>
          {loading ? (
            <Skeleton className="h-7 w-16 mb-1" />
          ) : (
            <div className="text-2xl font-bold">--</div>
          )}
          <div className="text-xs text-muted-foreground font-medium">
            Today Present
          </div>
        </CardContent>
      </Card>
      <Card data-ocid="admin.today_absent.card" className="shadow-card">
        <CardContent className="pt-5 pb-5">
          <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-3">
            <UserX size={22} />
          </div>
          {loading ? (
            <Skeleton className="h-7 w-16 mb-1" />
          ) : (
            <div className="text-2xl font-bold">--</div>
          )}
          <div className="text-xs text-muted-foreground font-medium">
            Today Absent
          </div>
        </CardContent>
      </Card>
    </>
  );
}
