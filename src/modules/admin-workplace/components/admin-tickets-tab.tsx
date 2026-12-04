"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Ticket,
  Search,
  Eye,
  EyeOff,
  RefreshCw,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { format } from "date-fns";

interface AdminTicketRow {
  id: string;
  ticket_number: string;
  title: string;
  status: string;
  priority: string | null;
  is_hidden_for_admin: boolean;
  created_at: string;
  system_types?: { name?: string } | null;
  profiles?: { full_name?: string; email?: string } | null;
  dev?: { full_name?: string; email?: string } | null;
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
          Confirmed Bug
        </Badge>
      );
    case "IN_DEVELOPMENT":
      return (
        <Badge
          variant="outline"
          className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px]"
        >
          In Development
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

export function AdminTicketsTab() {
  const [tickets, setTickets] = useState<AdminTicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "visible" | "hidden">("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin-workplace/tickets");
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load tickets");
      }
      setTickets(json.tickets || []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleToggleHide = async (ticket: AdminTicketRow, checked: boolean) => {
    const previous = ticket.is_hidden_for_admin;
    setTogglingId(ticket.id);
    setErrorMsg(null);

    // Optimistic UI update
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticket.id ? { ...t, is_hidden_for_admin: checked } : t
      )
    );

    try {
      const res = await fetch("/api/admin-workplace/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: ticket.id,
          isHiddenForAdmin: checked,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to update visibility");
      }
    } catch (err: unknown) {
      // Revert optimistic update on failure
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticket.id ? { ...t, is_hidden_for_admin: previous } : t
        )
      );
      setErrorMsg(err instanceof Error ? err.message : "Failed to update visibility");
    } finally {
      setTogglingId(null);
    }
  };

  const counts = useMemo(() => {
    const hidden = tickets.filter((t) => t.is_hidden_for_admin).length;
    return {
      total: tickets.length,
      hidden,
      visible: tickets.length - hidden,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (visibilityFilter === "hidden" && !t.is_hidden_for_admin) return false;
      if (visibilityFilter === "visible" && t.is_hidden_for_admin) return false;
      if (!q) return true;
      return (
        t.ticket_number?.toLowerCase().includes(q) ||
        t.title?.toLowerCase().includes(q) ||
        t.system_types?.name?.toLowerCase().includes(q) ||
        t.profiles?.full_name?.toLowerCase().includes(q) ||
        t.profiles?.email?.toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, visibilityFilter]);

  return (
    <Card className="border-border/70 shadow-xs rounded-2xl">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Ticket className="size-5 text-primary" />
              Tickets Visibility (Admin Only)
            </CardTitle>
            <CardDescription className="text-xs">
              Toggle tickets to hide them from Admin views (My Tickets, Heads Workspace, and Dev Workspace). PM and Dev accounts are not affected.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="text-xs font-mono">
              Total: {counts.total}
            </Badge>
            <Badge
              variant="outline"
              className="text-xs font-mono border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            >
              Hidden: {counts.hidden}
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadTickets}
              disabled={loading}
              className="h-8"
            >
              <RefreshCw className={`size-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by ticket #, title, system, or client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "all", label: `All (${counts.total})` },
                { id: "visible", label: `Visible (${counts.visible})` },
                { id: "hidden", label: `Hidden (${counts.hidden})` },
              ] as const
            ).map((btn) => (
              <Button
                key={btn.id}
                type="button"
                size="sm"
                variant={visibilityFilter === btn.id ? "default" : "outline"}
                onClick={() => setVisibilityFilter(btn.id)}
                className="h-8 text-xs rounded-lg"
              >
                {btn.label}
              </Button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <ShieldAlert className="size-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tickets Table */}
        <div className="rounded-xl border border-border/70 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-[115px] text-xs font-semibold">Ticket #</TableHead>
                <TableHead className="text-xs font-semibold">Title &amp; System</TableHead>
                <TableHead className="hidden md:table-cell text-xs font-semibold">Client</TableHead>
                <TableHead className="w-[125px] text-xs font-semibold">Status</TableHead>
                <TableHead className="hidden lg:table-cell w-[130px] text-xs font-semibold">Created</TableHead>
                <TableHead className="w-[170px] text-right text-xs font-semibold">Hide from Admin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-48 mb-1.5" />
                      <Skeleton className="h-3 w-28" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                    No tickets match your current filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => {
                  const isHidden = Boolean(ticket.is_hidden_for_admin);
                  const isBusy = togglingId === ticket.id;

                  return (
                    <TableRow
                      key={ticket.id}
                      className={
                        isHidden
                          ? "bg-muted/30 text-muted-foreground hover:bg-muted/50 transition-colors"
                          : "hover:bg-muted/30 transition-colors"
                      }
                    >
                      <TableCell className="font-mono text-xs font-semibold text-primary">
                        {ticket.ticket_number}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col min-w-0">
                          <span
                            className={`text-xs font-medium truncate max-w-[260px] sm:max-w-[340px] ${
                              isHidden ? "line-through opacity-75" : "text-foreground"
                            }`}
                          >
                            {ticket.title}
                          </span>
                          <span className="text-[11px] text-muted-foreground truncate">
                            {ticket.system_types?.name || "Unassigned System"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-xs text-muted-foreground">
                        {ticket.profiles?.full_name || ticket.profiles?.email || "—"}
                      </TableCell>
                      <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                      <TableCell className="hidden lg:table-cell text-[11px] text-muted-foreground">
                        {ticket.created_at
                          ? format(new Date(ticket.created_at), "MMM d, yyyy")
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                              isHidden
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-muted-foreground"
                            }`}
                          >
                            {isHidden ? (
                              <>
                                <EyeOff className="size-3.5" />
                                Hidden
                              </>
                            ) : (
                              <>
                                <Eye className="size-3.5" />
                                Visible
                              </>
                            )}
                          </span>
                          {isBusy && (
                            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                          )}
                          <Switch
                            checked={isHidden}
                            disabled={isBusy}
                            onCheckedChange={(checked) => handleToggleHide(ticket, checked)}
                            aria-label={`Hide ticket ${ticket.ticket_number} from Admin views`}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
