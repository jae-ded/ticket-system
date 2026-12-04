"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Wrench,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  AlertCircle,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";

interface TechTicketItem {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  status: string;
  priority: string | null;
  system_type_id: string | null;
  pm_notes?: string | null;
  dev_notes?: string | null;
  rejection_reason?: string | null;
  is_human_error?: boolean;
  attachments?: { name?: string; url?: string }[] | null;
  created_at: string;
  system_types?: { name?: string } | null;
  profiles?: { full_name?: string; email?: string } | null;
}

interface SystemOption {
  id: string;
  name: string;
  system_choices?: { id: string; label: string }[];
}

function getStatusBadge(status: string) {
  switch (status) {
    case "OPEN":
      return (
        <Badge
          variant="outline"
          className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 text-[10px]"
        >
          Open
        </Badge>
      );
    case "CONFIRMED_BUG":
      return (
        <Badge
          variant="outline"
          className="border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 text-[10px]"
        >
          Acknowledged
        </Badge>
      );
    case "IN_DEVELOPMENT":
      return (
        <Badge
          variant="outline"
          className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px]"
        >
          In Progress
        </Badge>
      );
    case "RESOLVED":
      return (
        <Badge
          variant="outline"
          className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px]"
        >
          Resolved
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge
          variant="outline"
          className="border-destructive/40 bg-destructive/10 text-destructive text-[10px]"
        >
          Rejected
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-[10px]">
          {status}
        </Badge>
      );
  }
}

function getPriorityBadge(priority?: string | null) {
  if (!priority) {
    return (
      <Badge variant="outline" className="text-[10px] text-muted-foreground">
        No Priority Set
      </Badge>
    );
  }
  switch (priority) {
    case "URGENT":
      return (
        <Badge
          variant="outline"
          className="border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400 text-[10px]"
        >
          Urgent
        </Badge>
      );
    case "HIGH":
      return (
        <Badge
          variant="outline"
          className="border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px]"
        >
          High
        </Badge>
      );
    case "MEDIUM":
      return (
        <Badge
          variant="outline"
          className="border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px]"
        >
          Medium
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="border-slate-500/40 bg-slate-500/10 text-slate-600 dark:text-slate-400 text-[10px]"
        >
          Low
        </Badge>
      );
  }
}

export default function TechSupportModule() {
  const [tickets, setTickets] = useState<TechTicketItem[]>([]);
  const [systems, setSystems] = useState<SystemOption[]>([]);
  const [assignedSystems, setAssignedSystems] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<TechTicketItem | null>(null);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Ticket edit fields
  const [selectedPriority, setSelectedPriority] = useState("MEDIUM");
  const [techNotes, setTechNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [isHumanError, setIsHumanError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Reject confirmation dialog
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectError, setRejectError] = useState(false);

  // Transfer system dialog
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferSystemId, setTransferSystemId] = useState("");
  const [transferChoiceId, setTransferChoiceId] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferError, setTransferError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/tech-support");
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load Tech Support tickets");
      }
      setTickets(json.tickets || []);
      setSystems(json.systems || []);
      setAssignedSystems(json.assignedSystems || []);
    } catch (err) {
      console.error("Failed to fetch Tech Support tickets:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const supabase = createClient();
    const channel = supabase
      .channel("tech-support-tickets")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tickets" },
        () => {
          loadData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  const selectTicket = (ticket: TechTicketItem) => {
    setSelectedTicket(ticket);
    setSelectedPriority(ticket.priority || "MEDIUM");
    setTechNotes(ticket.dev_notes || ticket.pm_notes || "");
    setRejectionReason(ticket.rejection_reason || "");
    setIsHumanError(Boolean(ticket.is_human_error));
    setActionError(null);
    setRejectError(false);
  };

  const handleToggleHumanError = async (checked: boolean | "indeterminate") => {
    if (!selectedTicket) return;
    const nextVal = Boolean(checked);
    setIsHumanError(nextVal);
    setSelectedTicket((prev) => (prev ? { ...prev, is_human_error: nextVal } : null));
    setTickets((prev) =>
      prev.map((item) =>
        item.id === selectedTicket.id ? { ...item, is_human_error: nextVal } : item
      )
    );

    try {
      await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHumanError: nextVal }),
      });
    } catch (err) {
      console.error("Failed to update human error tag:", err);
    }
  };

  const handleUpdateStatus = async (status: string, overrideReason?: string) => {
    if (!selectedTicket) return;
    setSubmitting(true);
    setActionError(null);

    try {
      const finalRejectionReason =
        overrideReason !== undefined ? overrideReason : rejectionReason;

      const res = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority: selectedPriority,
          devNotes: techNotes,
          pmNotes: techNotes,
          rejectionReason: finalRejectionReason,
          isHumanError,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to update ticket");
      }

      if (status === "RESOLVED" || status === "REJECTED") {
        setSelectedTicket(null);
        setTechNotes("");
        setRejectionReason("");
        setIsHumanError(false);
      } else {
        setSelectedTicket((prev) =>
          prev
            ? {
                ...prev,
                status,
                priority: selectedPriority,
                dev_notes: techNotes,
                pm_notes: techNotes,
                is_human_error: isHumanError,
              }
            : null
        );
      }
      setRejectError(false);
      await loadData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to update ticket status");
    } finally {
      setSubmitting(false);
    }
  };

  const openRejectDialog = () => {
    setActionError(null);
    setRejectError(false);
    setIsRejectDialogOpen(true);
  };

  const handleConfirmReject = () => {
    if (!rejectionReason.trim()) {
      setRejectError(true);
      return;
    }
    setRejectError(false);
    setIsRejectDialogOpen(false);
    handleUpdateStatus("REJECTED", rejectionReason);
  };

  const transferActiveSystem = systems.find((s) => s.id === transferSystemId);
  const transferAvailableChoices = transferActiveSystem?.system_choices || [];

  const openTransferDialog = () => {
    if (!selectedTicket) return;
    setTransferSystemId("");
    setTransferChoiceId("");
    setTransferReason("");
    setTransferError(null);
    setIsTransferOpen(true);
  };

  const handleTransferTicket = async () => {
    if (!selectedTicket || !transferSystemId) {
      setTransferError("Please select a target system.");
      return;
    }
    if (transferSystemId === selectedTicket.system_type_id) {
      setTransferError("Ticket is already in that system.");
      return;
    }

    setTransferring(true);
    setTransferError(null);
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemTypeId: transferSystemId,
          choiceId: transferChoiceId || null,
          transferReason: transferReason.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Failed to transfer ticket");
      }
      setIsTransferOpen(false);
      setSelectedTicket(null);
      await loadData();
    } catch (err: unknown) {
      setTransferError(err instanceof Error ? err.message : "Failed to transfer ticket");
    } finally {
      setTransferring(false);
    }
  };

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        t.ticket_number?.toLowerCase().includes(q) ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.profiles?.full_name?.toLowerCase().includes(q) ||
        t.profiles?.email?.toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedTickets = filteredTickets.slice(startIndex, startIndex + rowsPerPage);

  return (
    <div className="space-y-4 w-full">
      {/* Search & Status Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search Tech Support tickets by #, title, or client..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 text-xs h-10 rounded-xl"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Filter className="size-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus-visible:border-ring"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="CONFIRMED_BUG">Acknowledged</option>
            <option value="IN_DEVELOPMENT">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {assignedSystems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="font-medium">Assigned Tech Scope:</span>
          {assignedSystems.map((sys) => (
            <Badge
              key={sys.id}
              variant="secondary"
              className="text-[11px] bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/30"
            >
              {sys.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Split Panel: Ticket List (Left) + Action Panel (Right) */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* Left: Shared Tech Support Queue */}
        <Card className="lg:col-span-7 border-border/70 shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-border/60 py-3.5 px-4 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Wrench className="size-4 text-primary" />
                Tech Support Tickets ({filteredTickets.length})
              </CardTitle>
              <CardDescription className="text-[11px]">
                Shared queue visible to all Tech Support members
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-border/60">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2 p-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                ))}
              </div>
            ) : paginatedTickets.length === 0 ? (
              <div className="p-10 text-center text-xs text-muted-foreground">
                No Tech Support tickets found.
              </div>
            ) : (
              paginatedTickets.map((ticket) => {
                const isSelected = selectedTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => selectTicket(ticket)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                      isSelected
                        ? "bg-primary/10 border-l-4 border-l-primary"
                        : "hover:bg-muted/40 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-primary">
                        {ticket.ticket_number}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {ticket.is_human_error && (
                          <Badge
                            variant="outline"
                            className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px]"
                          >
                            Human Error
                          </Badge>
                        )}
                        {getPriorityBadge(ticket.priority)}
                        {getStatusBadge(ticket.status)}
                      </div>
                    </div>

                    <p className="text-sm font-semibold text-foreground line-clamp-1">
                      {ticket.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {ticket.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {ticket.created_at
                          ? format(new Date(ticket.created_at), "MMM d, yyyy · h:mm a")
                          : "—"}
                      </span>
                      <span className="truncate">
                        Client: {ticket.profiles?.full_name || ticket.profiles?.email || "Client"}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>

          {filteredTickets.length > 0 && (
            <CardFooter className="border-t border-border/60 py-2.5 px-4 flex items-center justify-between text-xs text-muted-foreground bg-muted/10">
              <div className="flex items-center gap-2">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
                <span>
                  {startIndex + 1}-{Math.min(startIndex + rowsPerPage, filteredTickets.length)} of{" "}
                  {filteredTickets.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-3.5" />
                </Button>
                <span className="px-1.5 font-mono text-[11px]">
                  {safePage} / {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>

        {/* Right: Ticket Resolution Panel (Direct Tech Support Resolution — No Assign Dev) */}
        <Card className="lg:col-span-5 border-border/70 shadow-xs rounded-2xl overflow-hidden flex flex-col">
          {!selectedTicket ? (
            <CardContent className="p-12 text-center space-y-2">
              <Wrench className="size-8 mx-auto text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">Select a Tech Support Ticket</p>
              <p className="text-xs text-muted-foreground">
                Click any ticket from the list to inspect details, add resolution notes, chat with the client, or mark it as resolved.
              </p>
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-border/60 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {selectedTicket.ticket_number}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {getStatusBadge(selectedTicket.status)}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-[11px] px-2"
                      onClick={openTransferDialog}
                    >
                      <ArrowRightLeft className="size-3 mr-1" />
                      Transfer
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-[11px] px-2"
                      nativeButton={false}
                      render={<Link href={`/tickets/${selectedTicket.id}`} />}
                    >
                      <MessageSquare className="size-3 mr-1" />
                      Chat
                    </Button>
                  </div>
                </div>
                <div>
                  <CardTitle className="text-base font-bold leading-snug">
                    {selectedTicket.title}
                  </CardTitle>
                  <CardDescription className="text-[11px] mt-0.5">
                    System: <strong>{selectedTicket.system_types?.name || "Tech Support"}</strong> · Client:{" "}
                    <strong>{selectedTicket.profiles?.full_name || selectedTicket.profiles?.email || "Client"}</strong>
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4 overflow-y-auto max-h-[55vh]">
                {/* Description */}
                <div className="rounded-xl border border-border/60 bg-muted/20 p-3 text-xs text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedTicket.description || "No description provided."}
                </div>

                {/* Attachments */}
                {Array.isArray(selectedTicket.attachments) && selectedTicket.attachments.length > 0 && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Paperclip className="size-3.5 text-primary" />
                      Attachments ({selectedTicket.attachments.length})
                    </Label>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTicket.attachments.map((att, idx) => (
                        <a
                          key={idx}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] text-primary hover:bg-muted transition-colors"
                        >
                          <Paperclip className="size-3" />
                          <span className="truncate max-w-[160px]">{att.name || `Attachment ${idx + 1}`}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Human Error Tag */}
                <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-3">
                  <Checkbox
                    id="tech-human-error"
                    checked={isHumanError}
                    onCheckedChange={handleToggleHumanError}
                  />
                  <Label htmlFor="tech-human-error" className="text-xs cursor-pointer">
                    Mark as Human Error (visible to internal staff only)
                  </Label>
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Severity / Priority Level</Label>
                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus-visible:border-ring"
                  >
                    <option value="LOW">Low - Minor issue</option>
                    <option value="MEDIUM">Medium - Normal workflow affected</option>
                    <option value="HIGH">High - Major issue</option>
                    <option value="URGENT">Urgent - System down / Critical</option>
                  </select>
                </div>

                {/* Tech Support Resolution Notes */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Tech Support Notes / Resolution Details</Label>
                  <Textarea
                    rows={3}
                    value={techNotes}
                    onChange={(e) => setTechNotes(e.target.value)}
                    placeholder="Enter troubleshooting steps, findings, or resolution details..."
                    className="text-xs rounded-xl resize-none"
                  />
                </div>

                {/* Rejection Reason */}
                {selectedTicket.status !== "RESOLVED" && selectedTicket.status !== "REJECTED" && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Rejection Reason (if rejecting ticket)</Label>
                    <Input
                      value={rejectionReason}
                      onChange={(e) => {
                        setRejectionReason(e.target.value);
                        if (rejectError && e.target.value.trim()) setRejectError(false);
                      }}
                      placeholder="e.g. Working as intended / Duplicate / Insufficient details"
                      className="text-xs h-9 rounded-xl"
                    />
                    {rejectError && !rejectionReason.trim() && (
                      <p className="text-[11px] text-destructive flex items-center gap-1">
                        <AlertCircle className="size-3" />
                        Please enter a rejection reason first.
                      </p>
                    )}
                  </div>
                )}

                {actionError && (
                  <p className="text-xs text-destructive flex items-center gap-1.5">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {actionError}
                  </p>
                )}
              </CardContent>

              <CardFooter className="shrink-0 flex flex-col gap-2 border-t border-border p-4 bg-muted/20">
                {/* Direct Tech Support Resolution */}
                {(selectedTicket.status === "OPEN" ||
                  selectedTicket.status === "CONFIRMED_BUG" ||
                  selectedTicket.status === "IN_DEVELOPMENT") && (
                  <Button
                    type="button"
                    size="sm"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={submitting}
                    onClick={() => handleUpdateStatus("RESOLVED")}
                  >
                    {submitting ? (
                      <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-3.5 mr-1.5" />
                    )}
                    Mark as Resolved
                  </Button>
                )}

                {selectedTicket.status === "OPEN" && (
                  <div className="grid grid-cols-2 gap-2 w-full">
                    <Button
                      type="button"
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                      disabled={submitting}
                      onClick={() => handleUpdateStatus("CONFIRMED_BUG")}
                    >
                      <CheckCircle2 className="size-3.5 mr-1" />
                      Acknowledge
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      disabled={submitting}
                      onClick={openRejectDialog}
                    >
                      <XCircle className="size-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}

                {selectedTicket.status === "CONFIRMED_BUG" && (
                  <div className="grid grid-cols-2 gap-2 w-full">
                    <Button
                      type="button"
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                      disabled={submitting}
                      onClick={() => handleUpdateStatus("IN_DEVELOPMENT")}
                    >
                      <Clock className="size-3.5 mr-1" />
                      Start Working
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      disabled={submitting}
                      onClick={openRejectDialog}
                    >
                      <XCircle className="size-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}

                {selectedTicket.status === "IN_DEVELOPMENT" && (
                  <div className="grid grid-cols-2 gap-2 w-full">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleUpdateStatus("IN_DEVELOPMENT")}
                    >
                      Save Notes &amp; Priority
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      disabled={submitting}
                      onClick={openRejectDialog}
                    >
                      <XCircle className="size-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}

                {(selectedTicket.status === "RESOLVED" || selectedTicket.status === "REJECTED") && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                    disabled={submitting}
                    onClick={() => handleUpdateStatus("OPEN")}
                  >
                    <RotateCcw className="size-3.5 mr-1.5" />
                    Reopen Ticket
                  </Button>
                )}
              </CardFooter>
            </>
          )}
        </Card>
      </div>

      {/* Reject Confirmation Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Ticket</DialogTitle>
            <DialogDescription className="text-xs">
              Provide a clear reason for rejecting{" "}
              <strong>{selectedTicket?.ticket_number}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">Rejection Reason</Label>
            <Textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (rejectError && e.target.value.trim()) setRejectError(false);
              }}
              placeholder="Explain why this ticket is being rejected..."
              className="text-xs"
            />
            {rejectError && (
              <p className="text-xs text-destructive">Rejection reason is required.</p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRejectDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={submitting}
              onClick={handleConfirmReject}
            >
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transfer System Dialog */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer Ticket to Another System</DialogTitle>
            <DialogDescription className="text-xs">
              Move <strong>{selectedTicket?.ticket_number}</strong> to another system category if it does not belong to Tech Support.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Target System</Label>
              <select
                value={transferSystemId}
                onChange={(e) => {
                  setTransferSystemId(e.target.value);
                  setTransferChoiceId("");
                  setTransferError(null);
                }}
                className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none"
              >
                <option value="">Select system...</option>
                {systems
                  .filter((s) => s.id !== selectedTicket?.system_type_id)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>

            {transferAvailableChoices.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs">Category / Choice (Optional)</Label>
                <select
                  value={transferChoiceId}
                  onChange={(e) => setTransferChoiceId(e.target.value)}
                  className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none"
                >
                  <option value="">None</option>
                  {transferAvailableChoices.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs">Transfer Note (Optional)</Label>
              <Input
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="Reason for transferring..."
                className="text-xs h-9"
              />
            </div>

            {transferError && <p className="text-xs text-destructive">{transferError}</p>}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTransferOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={transferring || !transferSystemId}
              onClick={handleTransferTicket}
            >
              {transferring && <Loader2 className="size-3.5 mr-1.5 animate-spin" />}
              Transfer Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
