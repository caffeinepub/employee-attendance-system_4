import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Ticket,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { IssueType, Status__2 } from "../../backend.d";
import { useAllTickets, useReplyTicket } from "../../hooks/useQueries";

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

export function AdminTickets() {
  const { data: tickets, isLoading } = useAllTickets();
  const replyTicket = useReplyTicket();

  const [replyOpen, setReplyOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [replyText, setReplyText] = useState("");

  const openTickets = (tickets ?? []).filter(
    (t) => t.status === Status__2.open,
  );
  const closedTickets = (tickets ?? []).filter(
    (t) => t.status !== Status__2.open,
  );

  const openReply = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setReplyText("");
    setReplyOpen(true);
  };

  const handleReply = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!replyText.trim()) {
      toast.error("Enter a reply message.");
      return;
    }
    try {
      await replyTicket.mutateAsync({
        ticketId: selectedTicketId,
        reply: replyText,
      });
      toast.success("Reply sent!");
      setReplyOpen(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to send reply.");
    }
  };

  const TicketList = ({ items }: { items: typeof tickets }) => {
    if (isLoading)
      return (
        <div data-ocid="tickets.loading_state" className="p-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      );
    if (!items || items.length === 0)
      return (
        <div
          data-ocid="tickets.empty_state"
          className="flex flex-col items-center py-12 text-muted-foreground"
        >
          <Ticket size={36} className="mb-3 opacity-40" />
          <p>No tickets found</p>
        </div>
      );
    return (
      <div className="divide-y">
        {items.map((t, idx) => (
          <div
            key={t.ticketId}
            data-ocid={`tickets.item.${idx + 1}`}
            className="px-5 py-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{t.ticketId}</span>
                  <Badge
                    variant="outline"
                    className={STATUS_STYLES[t.status] ?? ""}
                  >
                    {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {ISSUE_LABELS[t.issueType] ?? t.issueType}
                  </Badge>
                </div>
                <div className="text-sm font-medium text-foreground">
                  {t.empName}{" "}
                  <span className="text-muted-foreground font-normal">
                    ({t.empCode})
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mt-0.5 line-clamp-2">
                  {t.description}
                </p>
                {t.adminReply && (
                  <div className="mt-2 bg-blue-50 border border-blue-100 rounded px-3 py-2 text-sm">
                    <span className="font-medium text-xs text-blue-600">
                      Admin:{" "}
                    </span>
                    {t.adminReply}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                {t.status === Status__2.open && (
                  <Button
                    size="sm"
                    variant="outline"
                    data-ocid={`tickets.reply.${idx + 1}`}
                    onClick={() => openReply(t.ticketId)}
                    className="gap-1 text-xs h-7 whitespace-nowrap"
                  >
                    <MessageSquare size={12} /> Reply
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold">Support Tickets</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Manage employee support requests
        </p>
      </motion.div>

      {/* Reply dialog */}
      <Dialog open={replyOpen} onOpenChange={setReplyOpen}>
        <DialogContent data-ocid="tickets.reply_dialog">
          <DialogHeader>
            <DialogTitle>Reply to {selectedTicketId}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReply} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Reply Message</Label>
              <Textarea
                data-ocid="tickets.reply.textarea"
                placeholder="Type your reply here..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={4}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReplyOpen(false)}
                data-ocid="tickets.reply_cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                data-ocid="tickets.reply_confirm_button"
                disabled={replyTicket.isPending}
              >
                {replyTicket.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Send Reply
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Tabs defaultValue="open">
          <TabsList className="mb-4">
            <TabsTrigger value="open" data-ocid="tickets.open.tab">
              Open
              {!isLoading && (
                <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-1.5 py-0.5 rounded-full">
                  {openTickets.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="closed" data-ocid="tickets.closed.tab">
              Closed / Resolved
              {!isLoading && (
                <span className="ml-2 bg-muted text-muted-foreground text-xs px-1.5 py-0.5 rounded-full">
                  {closedTickets.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          <Card className="shadow-card">
            <CardContent className="p-0">
              <TabsContent value="open" className="mt-0">
                <TicketList items={openTickets} />
              </TabsContent>
              <TabsContent value="closed" className="mt-0">
                <TicketList items={closedTickets} />
              </TabsContent>
            </CardContent>
          </Card>
        </Tabs>
      </motion.div>
    </div>
  );
}
