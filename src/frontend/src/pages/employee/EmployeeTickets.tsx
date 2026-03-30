import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Loader2, Plus, Ticket } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { IssueType, Status__2 } from "../../backend.d";
import { useMyTickets, useSubmitTicket } from "../../hooks/useQueries";
import type { Session } from "../../hooks/useSession";

interface EmployeeTicketsProps {
  session: Session;
}

const ISSUE_LABELS: Record<string, string> = {
  [IssueType.loginIssue]: "Login Issue",
  [IssueType.attendanceIssue]: "Attendance Issue",
  [IssueType.appError]: "App Error",
  [IssueType.other]: "Other",
};

const STATUS_STYLES: Record<string, string> = {
  [Status__2.open]: "bg-yellow-100 text-yellow-800 border-yellow-200",
  [Status__2.resolved]: "bg-green-100 text-green-800 border-green-200",
  [Status__2.closed]: "bg-gray-100 text-gray-600 border-gray-200",
};

export function EmployeeTickets({ session }: EmployeeTicketsProps) {
  const { data: tickets, isLoading } = useMyTickets(session.empCode);
  const submitTicket = useSubmitTicket();
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState<IssueType>(IssueType.loginIssue);
  const [description, setDescription] = useState("");
  const [lastTicketId, setLastTicketId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error("Please describe your issue.");
      return;
    }
    try {
      const id = await submitTicket.mutateAsync({
        empCode: session.empCode,
        empName: session.name,
        issueType,
        description,
      });
      setLastTicketId(id);
      toast.success(`Ticket ${id} submitted successfully!`);
      setDescription("");
      setOpen(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit ticket.";
      toast.error(msg);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Support Tickets</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Raise and track support issues
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-ocid="tickets.open_modal_button" className="gap-2">
                <Plus size={16} /> Raise Ticket
              </Button>
            </DialogTrigger>
            <DialogContent data-ocid="tickets.dialog">
              <DialogHeader>
                <DialogTitle>Raise Support Ticket</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Issue Type</Label>
                  <Select
                    value={issueType}
                    onValueChange={(v) => setIssueType(v as IssueType)}
                  >
                    <SelectTrigger data-ocid="tickets.issue_type.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ISSUE_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea
                    data-ocid="tickets.description.textarea"
                    placeholder="Describe your issue in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    data-ocid="tickets.cancel_button"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    data-ocid="tickets.submit_button"
                    disabled={submitTicket.isPending}
                  >
                    {submitTicket.isPending ? (
                      <Loader2 size={14} className="animate-spin mr-2" />
                    ) : null}
                    Submit Ticket
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {lastTicketId && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-800"
        >
          <AlertCircle size={15} />
          Ticket <strong>{lastTicketId}</strong> submitted successfully.
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">My Tickets</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div data-ocid="tickets.loading_state" className="p-6 space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : !tickets || tickets.length === 0 ? (
              <div
                data-ocid="tickets.empty_state"
                className="flex flex-col items-center justify-center py-12 text-muted-foreground"
              >
                <Ticket size={36} className="mb-3 opacity-40" />
                <p>No tickets raised yet</p>
              </div>
            ) : (
              <div className="divide-y">
                {tickets.map((t, idx) => (
                  <div
                    key={t.ticketId}
                    data-ocid={`tickets.item.${idx + 1}`}
                    className="px-5 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-foreground text-sm">
                            {t.ticketId}
                          </span>
                          <Badge
                            variant="outline"
                            className={STATUS_STYLES[t.status] ?? ""}
                          >
                            {t.status.charAt(0).toUpperCase() +
                              t.status.slice(1)}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {ISSUE_LABELS[t.issueType] ?? t.issueType}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                          {t.description}
                        </p>
                        {t.adminReply && (
                          <div className="mt-2 bg-muted rounded-md px-3 py-2 text-sm">
                            <span className="font-medium text-xs text-muted-foreground">
                              Admin Reply:{" "}
                            </span>
                            {t.adminReply}
                          </div>
                        )}
                      </div>
                    </div>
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
