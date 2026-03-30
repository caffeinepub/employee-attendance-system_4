import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CalendarDays } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Status__1 } from "../../backend.d";
import { useMyAttendances } from "../../hooks/useQueries";
import type { Session } from "../../hooks/useSession";
import {
  nsToDateString,
  nsToTimeString,
  nsToWorkingHours,
} from "../../utils/helpers";

interface AttendanceHistoryProps {
  session: Session;
}

export function AttendanceHistory({ session }: AttendanceHistoryProps) {
  const { data: attendances, isLoading } = useMyAttendances(session.empCode);
  const [selectedMonth, setSelectedMonth] = useState<string>("all");

  const months = useMemo(() => {
    if (!attendances) return [];
    const set = new Set<string>();
    for (const a of attendances) {
      const d = new Date(Number(a.date) / 1_000_000);
      set.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      );
    }
    return Array.from(set).sort().reverse();
  }, [attendances]);

  const filtered = useMemo(() => {
    if (!attendances) return [];
    if (selectedMonth === "all")
      return [...attendances].sort((a, b) => Number(b.date - a.date));
    return attendances
      .filter((a) => {
        const d = new Date(Number(a.date) / 1_000_000);
        return (
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` ===
          selectedMonth
        );
      })
      .sort((a, b) => Number(b.date - a.date));
  }, [attendances, selectedMonth]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold text-foreground">
          Attendance History
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {session.name} · {session.empCode}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Records</CardTitle>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger
                className="w-44"
                data-ocid="attendance.month.select"
              >
                <SelectValue placeholder="Filter by month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Months</SelectItem>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {new Date(`${m}-01`).toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div
                data-ocid="attendance.loading_state"
                className="p-6 space-y-3"
              >
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                data-ocid="attendance.empty_state"
                className="flex flex-col items-center justify-center py-12 text-muted-foreground"
              >
                <CalendarDays size={36} className="mb-3 opacity-40" />
                <p>No attendance records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Date</TableHead>
                      <TableHead>Punch In</TableHead>
                      <TableHead>Punch Out</TableHead>
                      <TableHead>Working Hours</TableHead>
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
                        <TableCell className="font-medium">
                          {nsToDateString(att.date)}
                        </TableCell>
                        <TableCell>{nsToTimeString(att.punchIn)}</TableCell>
                        <TableCell>{nsToTimeString(att.punchOut)}</TableCell>
                        <TableCell>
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
