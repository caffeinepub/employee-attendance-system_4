import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CalendarDays,
  Download,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Status__1 } from "../../backend.d";
import {
  useEmployeesList,
  useMyAttendances,
  usePunchIn,
  usePunchOut,
} from "../../hooks/useQueries";
import {
  exportToCSV,
  nsToDateString,
  nsToTimeString,
  nsToWorkingHours,
} from "../../utils/helpers";

const DEPARTMENTS = [
  "all",
  "Designing",
  "HR",
  "Social Media",
  "Accounts",
  "Marketing",
  "Operations",
  "IT",
  "E-commerce",
  "Trading",
  "Production",
  "Pantry",
  "Customer Support",
];

export function AdminAttendance() {
  const { data: employees } = useEmployeesList();
  const [selectedEmp, setSelectedEmp] = useState<string>("all");
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Admin manual punch state
  const [manualPunchEmp, setManualPunchEmp] = useState<string>("");
  const punchInMut = usePunchIn();
  const punchOutMut = usePunchOut();

  const empCode =
    selectedEmp !== "all" ? selectedEmp : (employees?.[0]?.empCode ?? null);
  const { data: attendances, isLoading } = useMyAttendances(empCode);

  const filtered = useMemo(() => {
    if (!attendances) return [];
    return attendances
      .filter((a) => {
        if (search && !a.empCode.toLowerCase().includes(search.toLowerCase()))
          return false;
        return true;
      })
      .sort((a, b) => Number(b.date - a.date));
  }, [attendances, search]);

  const handleExport = () => {
    const headers = [
      "Date",
      "Employee Code",
      "Punch In",
      "Punch Out",
      "Working Hours",
      "Status",
    ];
    const rows = filtered.map((a) => [
      nsToDateString(a.date),
      a.empCode,
      nsToTimeString(a.punchIn),
      nsToTimeString(a.punchOut),
      nsToWorkingHours(a.workingHours),
      a.status === Status__1.present ? "Present" : "Absent",
    ]);
    exportToCSV(
      headers,
      rows,
      `attendance-${new Date().toISOString().split("T")[0]}.csv`,
    );
  };

  const handleAdminPunchIn = async () => {
    if (!manualPunchEmp) {
      toast.error("Please select an employee.");
      return;
    }
    try {
      await punchInMut.mutateAsync(manualPunchEmp);
      toast.success(`Punch In recorded for ${manualPunchEmp}.`);
    } catch (e: any) {
      toast.error(e?.message ?? "Punch In failed.");
    }
  };

  const handleAdminPunchOut = async () => {
    if (!manualPunchEmp) {
      toast.error("Please select an employee.");
      return;
    }
    try {
      await punchOutMut.mutateAsync(manualPunchEmp);
      toast.success(`Punch Out recorded for ${manualPunchEmp}.`);
    } catch (e: any) {
      toast.error(e?.message ?? "Punch Out failed.");
    }
  };

  const isBusy = punchInMut.isPending || punchOutMut.isPending;

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Attendance Records</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              View and manage attendance
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleExport}
            data-ocid="attendance.export.button"
            className="gap-2"
          >
            <Download size={16} /> Export CSV
          </Button>
        </div>
      </motion.div>

      {/* Admin Manual Punch Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.02 }}
      >
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 shadow-card">
          <CardHeader className="pb-3 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-300">
              <ShieldCheck size={16} />
              Admin Manual Punch (for GPS issues)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-48">
                <Select
                  value={manualPunchEmp}
                  onValueChange={setManualPunchEmp}
                >
                  <SelectTrigger data-ocid="admin.manual_punch.employee.select">
                    <SelectValue placeholder="Select employee..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(employees ?? []).map((emp) => (
                      <SelectItem key={emp.empCode} value={emp.empCode}>
                        {emp.name} ({emp.empCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleAdminPunchIn}
                disabled={isBusy || !manualPunchEmp}
                className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                data-ocid="admin.manual_punch_in.button"
              >
                <LogIn size={15} /> Punch In
              </Button>
              <Button
                onClick={handleAdminPunchOut}
                disabled={isBusy || !manualPunchEmp}
                variant="outline"
                className="gap-2 border-orange-400 text-orange-700 hover:bg-orange-50"
                data-ocid="admin.manual_punch_out.button"
              >
                <LogOut size={15} /> Punch Out
              </Button>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
              Use this when an employee cannot punch due to GPS/location
              permission issues.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              data-ocid="attendance.search.input"
              placeholder="Search employee code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={selectedEmp} onValueChange={setSelectedEmp}>
            <SelectTrigger
              className="w-48"
              data-ocid="attendance.employee.select"
            >
              <SelectValue placeholder="All Employees" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Employees</SelectItem>
              {(employees ?? []).map((emp) => (
                <SelectItem key={emp.empCode} value={emp.empCode}>
                  {emp.name} ({emp.empCode})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedDept} onValueChange={setSelectedDept}>
            <SelectTrigger
              className="w-44"
              data-ocid="attendance.department.select"
            >
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d === "all" ? "All Departments" : d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card className="shadow-card">
          <CardContent className="p-0">
            {isLoading ? (
              <div
                data-ocid="attendance.loading_state"
                className="p-6 space-y-3"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                data-ocid="attendance.empty_state"
                className="flex flex-col items-center py-12 text-muted-foreground"
              >
                <CalendarDays size={36} className="mb-3 opacity-40" />
                <p>No records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Date</TableHead>
                      <TableHead>Employee</TableHead>
                      <TableHead>Punch In</TableHead>
                      <TableHead>Punch Out</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((att, idx) => (
                      <TableRow
                        key={`${att.empCode}-${att.date.toString()}`}
                        data-ocid={`attendance.item.${idx + 1}`}
                        className={idx % 2 === 0 ? "" : "bg-muted/30"}
                      >
                        <TableCell className="font-medium text-sm">
                          {nsToDateString(att.date)}
                        </TableCell>
                        <TableCell className="text-sm">{att.empCode}</TableCell>
                        <TableCell className="text-sm">
                          {nsToTimeString(att.punchIn)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {nsToTimeString(att.punchOut)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {nsToWorkingHours(att.workingHours)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              att.status === Status__1.present
                                ? "bg-green-100 text-green-800 border-green-200"
                                : "bg-red-100 text-red-800 border-red-200"
                            }
                          >
                            {att.status === Status__1.present
                              ? "Present"
                              : "Absent"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
