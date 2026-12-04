"use client";

import { useEffect, useState, useCallback } from "react";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

interface PendingRatingTicket {
  id: string;
  ticket_number: string;
  title: string;
  updated_at: string;
  system_name: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const LOW_RATING_PROMPTS: Record<number, { text: string; className: string }> = {
  1: {
    text: "REALLY?",
    className:
      "border-destructive/40 bg-destructive/10 text-destructive font-bold",
  },
  2: {
    text: "Oh No!",
    className:
      "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300 font-bold",
  },
  3: {
    text: "Are you sure?",
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold",
  },
};

export function TicketRatingModal({ userId }: { userId: string }) {
  const [queue, setQueue] = useState<PendingRatingTicket[]>([]);
  const [totalInitial, setTotalInitial] = useState(0);
  const [ratedInSession, setRatedInSession] = useState(0);
  const [selectedStars, setSelectedStars] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    ticketNumber: string;
    stars: number;
  } | null>(null);

  const loadPendingRatings = useCallback(async () => {
    try {
      const res = await fetch("/api/tickets/ratings");
      if (!res.ok) return;
      const json = await res.json();
      const incoming: PendingRatingTicket[] = json.tickets || [];
      setQueue(incoming);
      setTotalInitial((prev) => (prev === 0 ? incoming.length : Math.max(prev, incoming.length + ratedInSession)));
    } catch {
      // ignore background fetch errors
    }
  }, [ratedInSession]);

  useEffect(() => {
    loadPendingRatings();

    const supabase = createClient();
    const channel = supabase
      .channel(`client-ticket-ratings-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "tickets",
          filter: `client_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as { status?: string; rating?: number | null };
          if (updated?.status === "RESOLVED" && updated?.rating == null) {
            loadPendingRatings();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, loadPendingRatings]);

  const currentTicket = queue[0] || null;

  const handleSubmit = async () => {
    if (!currentTicket || selectedStars < 1 || selectedStars > 5) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/tickets/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: currentTicket.id,
          rating: selectedStars,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to submit rating");
      }

      const submittedTicketNumber = currentTicket.ticket_number;
      const submittedStars = selectedStars;

      // Remove rated ticket from queue and display success modal
      setQueue((prev) => {
        const remaining = prev.filter((t) => t.id !== currentTicket.id);
        if (remaining.length > 0) {
          setRatedInSession((c) => c + 1);
        }
        return remaining;
      });
      setSelectedStars(0);
      setSubmittedInfo({
        ticketNumber: submittedTicketNumber,
        stars: submittedStars,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueAfterSuccess = () => {
    setSubmittedInfo(null);
    if (queue.length === 0) {
      setTotalInitial(0);
      setRatedInSession(0);
    }
  };

  if (!currentTicket && !submittedInfo) return null;

  if (submittedInfo) {
    const hasMore = queue.length > 0;
    return (
      <Dialog
        open={true}
        onOpenChange={(open) => {
          if (!open && !hasMore) {
            handleContinueAfterSuccess();
          }
        }}
        disablePointerDismissal={hasMore}
      >
        <DialogContent className="sm:max-w-sm" showCloseButton={!hasMore}>
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="size-6" />
            </div>
            <DialogHeader className="items-center space-y-1">
              <DialogTitle className="text-base font-bold text-foreground">
                Rating Submitted!
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Thank you for rating{" "}
                <span className="font-mono font-semibold text-foreground">
                  {submittedInfo.ticketNumber}
                </span>
                .
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center justify-center gap-1 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`size-5 ${
                    star <= submittedInfo.stars
                      ? "fill-amber-400 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                      : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              className="w-full"
              onClick={handleContinueAfterSuccess}
            >
              {hasMore ? `Rate Next Ticket (${queue.length} left)` : "Done"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  if (!currentTicket) return null;

  const currentStep = Math.min(ratedInSession + 1, Math.max(totalInitial, queue.length));
  const totalSteps = Math.max(totalInitial, ratedInSession + queue.length);

  return (
    <Dialog open={true} onOpenChange={() => {}} disablePointerDismissal>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge
              variant="outline"
              className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 gap-1 text-[11px]"
            >
              <CheckCircle2 className="size-3.5" />
              Ticket Resolved
            </Badge>
            {totalSteps > 1 && (
              <Badge variant="secondary" className="text-[11px] font-mono">
                {currentStep} of {totalSteps}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-base font-bold text-foreground">
            Rate Your Support Experience
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Please rate how we resolved your ticket from 1 to 5 stars.
          </DialogDescription>
        </DialogHeader>

        {/* Ticket info card */}
        <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-primary">
              {currentTicket.ticket_number}
            </span>
            <Badge variant="outline" className="text-[10px]">
              {currentTicket.system_name}
            </Badge>
          </div>
          <p className="text-sm font-medium text-foreground line-clamp-2">
            {currentTicket.title}
          </p>
        </div>

        {/* 1 - 5 Star Selector (Click-only) */}
        <div className="py-3 flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= selectedStars;
              return (
                <button
                  key={star}
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSelectedStars(star);
                    setErrorMsg(null);
                  }}
                  aria-label={`Rate ${star} out of 5 stars`}
                  className="p-1.5 rounded-full transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-50"
                >
                  <Star
                    className={`size-8 transition-colors ${
                      filled
                        ? "fill-amber-400 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                        : "text-muted-foreground/40 hover:text-amber-400/70"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-muted-foreground min-h-4">
            {selectedStars > 0
              ? `${selectedStars} / 5 — ${RATING_LABELS[selectedStars]}`
              : "Tap a star to rate"}
          </span>
        </div>

        {errorMsg && (
          <p className="text-xs text-destructive text-center">{errorMsg}</p>
        )}

        <div className="min-h-10 flex items-center justify-center">
          {LOW_RATING_PROMPTS[selectedStars] && (
            <div
              className={`w-full rounded-xl border px-3 py-2 text-center text-sm tracking-wide transition-all ${LOW_RATING_PROMPTS[selectedStars].className}`}
            >
              {LOW_RATING_PROMPTS[selectedStars].text}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            className="w-full"
            disabled={submitting || selectedStars < 1}
            onClick={handleSubmit}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 mr-1.5 animate-spin" />
                Submitting...
              </>
            ) : queue.length > 1 ? (
              "Submit & Next Ticket"
            ) : (
              "Submit Rating"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
