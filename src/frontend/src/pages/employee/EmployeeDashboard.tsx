import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Status__1 } from "../../backend.d";
import {
  usePunchIn,
  usePunchOut,
  useTodayAttendance,
} from "../../hooks/useQueries";
import type { Session } from "../../hooks/useSession";
import {
  checkOfficeLocation,
  nsToTimeString,
  nsToWorkingHours,
} from "../../utils/helpers";

interface EmployeeDashboardProps {
  session: Session;
}

export function EmployeeDashboard({ session }: EmployeeDashboardProps) {
  const { data: todayAtt, isLoading } = useTodayAttendance(session.empCode);
  const punchInMut = usePunchIn();
  const punchOutMut = usePunchOut();
  const [gpsLoading, setGpsLoading] = useState(false);

  const hasPunchedIn = !!todayAtt?.punchIn;
  const hasPunchedOut = !!todayAtt?.punchOut;
  const isPresent = todayAtt?.status === Status__1.present;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handlePunchIn = async () => {
    if (hasPunchedIn) {
      toast.error("Already punched in today.");
      return;
    }
    setGpsLoading(true);
    const gps = await checkOfficeLocation();
    setGpsLoading(false);
    if (!gps.allowed) {
      toast.error(gps.error ?? "Location check failed.");
      return;
    }
    try {
      await punchInMut.mutateAsync(session.empCode);
      toast.success("Punch In successful!");
    } catch (e: any) {
      toast.error(e?.message ?? "Punch In failed.");
    }
  };

  const handlePunchOut = async () => {
    if (!hasPunchedIn) {
      toast.error("Please punch in first.");
      return;
    }
    if (hasPunchedOut) {
      toast.error("Already punched out today.");
      return;
    }
    setGpsLoading(true);
    const gps = await checkOfficeLocation();
    setGpsLoading(false);
    if (!gps.allowed) {
      toast.error(gps.error ?? "Location check failed.");
      return;
    }
    try {
      await punchOutMut.mutateAsync(session.empCode);
      toast.success("Punch Out successful!");
    } catch (e: any) {
      toast.error(e?.message ?? "Punch Out failed.");
    }
  };

  const isBusy = punchInMut.isPending || punchOutMut.isPending || gpsLoading;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Good {getGreeting()}, {session.name.split(" ")[0]}!
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {session.department} · {session.empCode}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Date card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
      >
        <Card className="bg-primary text-primary-foreground shadow-card2">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center gap-3">
              <CalendarDays size={22} />
              <div>
                <div className="text-primary-foreground/80 text-xs font-medium uppercase tracking-wide">
                  Today
                </div>
                <div className="text-lg font-semibold">{today}</div>
              </div>
              <div className="ml-auto">
                {isLoading ? (
                  <Badge
                    variant="secondary"
                    className="bg-white/20 text-primary-foreground border-0"
                  >
                    Loading...
                  </Badge>
                ) : (
                  <Badge
                    className={`border-0 ${isPresent ? "bg-green-500 text-white" : "bg-white/20 text-primary-foreground"}`}
                  >
                    {isPresent ? "Present" : "Not Marked"}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Punch buttons */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Attendance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Button
                data-ocid="dashboard.punch_in.button"
                size="lg"
                disabled={hasPunchedIn || isBusy || isLoading}
                onClick={handlePunchIn}
                className="h-16 text-base font-semibold bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
              >
                {punchInMut.isPending || gpsLoading ? (
                  <Loader2 size={20} className="animate-spin mr-2" />
                ) : (
                  <LogIn size={20} className="mr-2" />
                )}
                Punch In
              </Button>
              <Button
                data-ocid="dashboard.punch_out.button"
                size="lg"
                disabled={!hasPunchedIn || hasPunchedOut || isBusy || isLoading}
                onClick={handlePunchOut}
                className="h-16 text-base font-semibold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
              >
                {punchOutMut.isPending || gpsLoading ? (
                  <Loader2 size={20} className="animate-spin mr-2" />
                ) : (
                  <LogOut size={20} className="mr-2" />
                )}
                Punch Out
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-muted rounded-lg px-4 py-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Punch In
                </div>
                <div className="font-semibold text-foreground">
                  {isLoading ? "..." : nsToTimeString(todayAtt?.punchIn)}
                </div>
              </div>
              <div className="bg-muted rounded-lg px-4 py-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Punch Out
                </div>
                <div className="font-semibold text-foreground">
                  {isLoading ? "..." : nsToTimeString(todayAtt?.punchOut)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Working hours */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
      >
        <Card className="shadow-card">
          <CardContent className="pt-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/15 flex items-center justify-center">
                <Clock size={22} className="text-accent" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Working Hours Today
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {isLoading ? "--" : nsToWorkingHours(todayAtt?.workingHours)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Location info */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
      >
        <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/60 rounded-lg px-4 py-3">
          <MapPin size={15} className="mt-0.5 flex-shrink-0 text-accent" />
          <span>
            Punch In/Out requires you to be within 100m of the office at Satya
            Niketan, New Delhi-110021.
          </span>
        </div>
      </motion.div>
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}
