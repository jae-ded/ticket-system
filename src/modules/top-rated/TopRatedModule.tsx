"use client";

import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  Trophy,
  Star,
  Calendar,
  RotateCcw,
  Search,
  Layers,
  Award,
  AlertCircle,
  Clock,
  TicketCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";

type QuickRange = "today" | "this_week" | "last_week" | "this_month" | "all_time" | "custom";

interface SystemStarBreakdown {
  id: string;
  name: string;
  stars: number;
  ratedTicketsCount: number;
}

interface PmRatingRank {
  id: string;
  name: string;
  email: string;
  role?: "PM" | "TECH";
  avatarUrl: string | null;
  scopeCount: number;
  systems: SystemStarBreakdown[];
  rawStars: number;
  totalStars: number;
  ratedTicketsCount: number;
  avgPerTicket: number | null;
  latestRatedAt: string | null;
}

interface TopRatedResponse {
  range: QuickRange;
  period: {
    startDate: string | null;
    endDate: string | null;
  };
  summary: {
    totalPms: number;
    totalRatedTickets: number;
    totalStarsPool: number;
  };
  rankings: PmRatingRank[];
}

const QUICK_RANGES: { id: QuickRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "this_week", label: "This Week" },
  { id: "last_week", label: "Last Week" },
  { id: "this_month", label: "This Month" },
  { id: "all_time", label: "All Time" },
  { id: "custom", label: "Custom Date" },
];

const CONFETTI_COLORS = [
  "#f59e0b", // amber
  "#fbbf24", // gold
  "#3b82f6", // blue
  "#10b981", // emerald
  "#ec4899", // pink
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#f97316", // orange
];

function ConfettiCanvas({
  burstKey,
  originRef,
}: {
  burstKey: number;
  originRef: React.RefObject<HTMLDivElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      vRot: number;
      shape: "rect" | "circle" | "star";
      opacity: number;
      gravity: number;
      decay: number;
    }

    const getOrigin = () => {
      const rect = originRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        return {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height * 0.25,
          spreadX: rect.width * 0.45,
        };
      }
      return {
        cx: canvas.width * 0.55,
        cy: canvas.height * 0.45,
        spreadX: 120,
      };
    };

    const particles: Particle[] = [];

    const createFountainParticle = (isBurst: boolean): Particle => {
      const { cx, cy, spreadX } = getOrigin();
      const shapes: ("rect" | "circle" | "star")[] = ["star", "star", "rect", "circle"];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      // Launch upward in a fan arc (-145deg to -35deg)
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * (isBurst ? 1.5 : 1.15);
      const speed = isBurst ? 4.5 + Math.random() * 5.5 : 3.2 + Math.random() * 3.8;

      return {
        x: cx + (Math.random() - 0.5) * spreadX,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: shape === "star" ? 7 + Math.random() * 6 : 5 + Math.random() * 4.5,
        color:
          shape === "star"
            ? Math.random() > 0.25
              ? "#fbbf24"
              : "#f59e0b"
            : CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        shape,
        opacity: 1,
        gravity: isBurst ? 0.13 : 0.09,
        decay: isBurst ? 0.009 : 0.0075,
      };
    };

    const spawnBurst = () => {
      for (let i = 0; i < 42; i++) {
        particles.push(createFountainParticle(true));
      }
    };

    triggerBurstRef.current = spawnBurst;
    // Slight delay on mount so the 1st place card has laid out
    const initTimer = window.setTimeout(() => {
      spawnBurst();
    }, 150);

    const drawStar = (cx: number, cy: number, outerR: number) => {
      const innerR = outerR * 0.45;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    let rafId = 0;
    let lastEmit = 0;

    const tick = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Gentle continuous fountain from the 1st Place card
      if (originRef.current && now - lastEmit > 110 && particles.length < 75) {
        particles.push(createFountainParticle(false));
        lastEmit = now;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.opacity -= p.decay;

        if (p.opacity <= 0 || p.y > canvas.height + 30) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.55);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(0, 0, p.size * 0.75);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [originRef]);

  useEffect(() => {
    if (burstKey > 0) {
      triggerBurstRef.current?.();
    }
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function TopRatedModule() {
  const [range, setRange] = useState<QuickRange>("this_month");
  const [fromDate, setFromDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(1);
    return format(d, "yyyy-MM-dd");
  });
  const [toDate, setToDate] = useState<string>(() => format(new Date(), "yyyy-MM-dd"));
  const [search, setSearch] = useState("");
  const [data, setData] = useState<TopRatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const firstPlaceRef = useRef<HTMLDivElement | null>(null);

  const loadRankings = useCallback(
    async (activeRange: QuickRange, customFrom: string, customTo: string, triggerConfetti = false) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ range: activeRange });
        if (activeRange === "custom") {
          if (customFrom) params.set("from", customFrom);
          if (customTo) params.set("to", customTo);
        }

        const res = await fetch(`/api/top-rated?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load Top Rated rankings");
        }
        setData(json);
        if (triggerConfetti && (json.rankings || []).some((r: PmRatingRank) => r.totalStars > 0)) {
          setConfettiKey((k) => k + 1);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load Top Rated rankings");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadRankings(range, fromDate, toDate, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRangeChange = (nextRange: QuickRange) => {
    setRange(nextRange);
    if (nextRange !== "custom") {
      loadRankings(nextRange, fromDate, toDate, false);
    } else {
      loadRankings("custom", fromDate, toDate, false);
    }
  };

  const handleReset = () => {
    const firstDay = new Date();
    firstDay.setDate(1);
    const defaultFrom = format(firstDay, "yyyy-MM-dd");
    const defaultTo = format(new Date(), "yyyy-MM-dd");
    setRange("this_month");
    setFromDate(defaultFrom);
    setToDate(defaultTo);
    setSearch("");
    loadRankings("this_month", defaultFrom, defaultTo, true);
  };

  const filteredRankings = useMemo(() => {
    const all = data?.rankings || [];
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (pm) =>
        pm.name.toLowerCase().includes(q) ||
        pm.email.toLowerCase().includes(q) ||
        pm.systems.some((s) => s.name.toLowerCase().includes(q))
    );
  }, [data, search]);

  const top3 = useMemo(() => {
    const list = data?.rankings || [];
    return {
      first: list[0] || null,
      second: list[1] || null,
      third: list[2] || null,
    };
  }, [data]);

  const periodLabel = useMemo(() => {
    if (!data?.period.startDate && !data?.period.endDate) return "All Time";
    const start = data.period.startDate ? format(new Date(data.period.startDate), "MMM d, yyyy") : "...";
    const end = data.period.endDate ? format(new Date(data.period.endDate), "MMM d, yyyy") : "...";
    return start === end ? start : `${start} – ${end}`;
  }, [data]);

  const renderPodiumCard = (
    pm: PmRatingRank | null,
    place: 1 | 2 | 3
  ) => {
    const isFirst = place === 1;
    const isSecond = place === 2;

    const cardStyles = isFirst
      ? "border-amber-400/70 dark:border-amber-500/50 bg-gradient-to-b from-amber-50/90 via-card to-card dark:from-amber-950/35 dark:via-card dark:to-card shadow-lg shadow-amber-500/10 md:-translate-y-3 ring-1 ring-amber-400/40"
      : isSecond
      ? "border-slate-300/80 dark:border-slate-600/60 bg-gradient-to-b from-slate-50/90 via-card to-card dark:from-slate-900/50 dark:via-card dark:to-card shadow-sm"
      : "border-orange-300/70 dark:border-orange-700/50 bg-gradient-to-b from-orange-50/80 via-card to-card dark:from-orange-950/30 dark:via-card dark:to-card shadow-sm";

    const badgeStyles = isFirst
      ? "bg-amber-400 text-amber-950 dark:bg-amber-500 dark:text-amber-950 font-bold shadow-xs"
      : isSecond
      ? "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100 font-semibold"
      : "bg-orange-200/80 text-orange-900 dark:bg-orange-900/60 dark:text-orange-200 font-semibold";

    const scoreColor = isFirst
      ? "text-amber-600 dark:text-amber-400"
      : isSecond
      ? "text-slate-700 dark:text-slate-200"
      : "text-orange-700 dark:text-orange-400";

    const placeLabel = isFirst ? "1ST PLACE CHAMPION" : isSecond ? "2ND PLACE" : "3RD PLACE";
    const medalEmoji = isFirst ? "🏆" : isSecond ? "🥈" : "🥉";

    return (
      <Card
        onClick={isFirst ? () => setConfettiKey((k) => k + 1) : undefined}
        title={isFirst ? "Click to celebrate with confetti!" : undefined}
        className={`relative overflow-hidden rounded-2xl transition-all ${cardStyles} ${
          isFirst ? "cursor-pointer select-none hover:shadow-amber-500/20 active:scale-[0.99]" : ""
        }`}
      >
        <CardContent className="p-5 space-y-4">
          {/* Top badge & medal */}
          <div className="flex items-start justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] tracking-wide uppercase ${badgeStyles}`}
            >
              {isFirst ? <Trophy className="size-3.5" /> : <Award className="size-3.5" />}
              {placeLabel}
            </span>
            <span className="text-3xl leading-none select-none drop-shadow-xs">
              {medalEmoji}
            </span>
          </div>

          {pm ? (
            <>
              {/* Member Identity */}
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="size-11 border-2 border-border shrink-0">
                  <AvatarImage src={pm.avatarUrl || undefined} alt={pm.name} />
                  <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                    {getInitials(pm.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-base font-extrabold tracking-tight uppercase text-foreground truncate">
                      {pm.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className={`text-[9px] uppercase font-mono shrink-0 ${
                        pm.role === "TECH"
                          ? "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300"
                          : "border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300"
                      }`}
                    >
                      {pm.role === "TECH" ? "Tech" : "PM"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{pm.email}</p>
                </div>
              </div>

              {/* Scoped Systems Pills */}
              <div className="flex flex-wrap items-center gap-1.5 min-h-6">
                {pm.systems.length > 0 ? (
                  <>
                    {pm.systems.slice(0, 3).map((sys) => (
                      <Badge
                        key={sys.id}
                        variant="secondary"
                        className="text-[10px] font-medium bg-muted/80 text-foreground/90 border border-border/60"
                      >
                        {sys.name}
                      </Badge>
                    ))}
                    {pm.systems.length > 3 && (
                      <Badge variant="outline" className="text-[10px]">
                        +{pm.systems.length - 3} more
                      </Badge>
                    )}
                  </>
                ) : (
                  <Badge variant="outline" className="text-[10px] border-dashed text-muted-foreground">
                    No scoped systems
                  </Badge>
                )}
              </div>

              {/* Score Box */}
              <div className="rounded-xl border border-border/70 bg-background/80 dark:bg-muted/30 p-3.5 flex items-end justify-between gap-3">
                <div className="space-y-1 text-[11px] text-muted-foreground">
                  <p className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground/90">
                    Weighted Stars
                  </p>
                  <div className="flex items-center gap-1.5 text-foreground font-medium">
                    <TicketCheck className="size-3.5 text-primary shrink-0" />
                    <span>{pm.ratedTicketsCount} rated ticket(s)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="size-3.5 shrink-0" />
                    <span>
                      {pm.role === "TECH"
                        ? `${pm.rawStars}★ resolved by tech`
                        : `${pm.rawStars}★ ÷ ${pm.scopeCount || 1} system${pm.scopeCount === 1 ? "" : "s"}`}
                    </span>
                  </div>
                  {pm.latestRatedAt && (
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <Clock className="size-3 shrink-0" />
                      <span>{format(new Date(pm.latestRatedAt), "MMM d, yyyy h:mm a")}</span>
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className={`flex items-center justify-end gap-1 text-2xl font-black font-mono ${scoreColor}`}>
                    <Star className="size-5 fill-amber-400 text-amber-500 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                    <span>{pm.totalStars.toFixed(2)}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    total stars
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No member ranked yet
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-12">
      {!loading && data && (
        <ConfettiCanvas burstKey={confettiKey} originRef={firstPlaceRef} />
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/25 shrink-0">
            <Trophy className="size-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight uppercase text-foreground font-heading">
                Top Rated Rankings
              </h1>
              <Badge
                variant="outline"
                className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase"
              >
                PM &amp; Tech Leaderboard
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              PM: Stars across handled tickets/systems ÷ Scoped Systems &bull; Tech Support: Stars from tickets resolved directly
            </p>
          </div>
        </div>

        {/* Summary Pill */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
              <Star className="size-4 fill-amber-400 text-amber-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Total Rated Tickets
              </p>
              <p className="text-lg font-black font-mono leading-tight text-foreground">
                {data?.summary.totalRatedTickets ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Range & Custom Date Filter Bar */}
      <Card className="border-border/70 shadow-xs rounded-2xl">
        <CardContent className="p-3.5 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Quick Range Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_RANGES.map((opt) => (
                <Button
                  key={opt.id}
                  type="button"
                  size="sm"
                  variant={range === opt.id ? "default" : "outline"}
                  className="h-8 text-xs rounded-lg"
                  onClick={() => handleRangeChange(opt.id)}
                >
                  {opt.id === "custom" && <Calendar className="size-3.5 mr-1" />}
                  {opt.label}
                </Button>
              ))}
            </div>

            {/* Search + Reset */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Search PM, Tech, or system..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-xs rounded-lg"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-lg gap-1 shrink-0"
                onClick={handleReset}
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            </div>
          </div>

          {/* Custom Date From / To */}
          {range === "custom" && (
            <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-border/60">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground block">
                  From
                </label>
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-8 text-xs w-40 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground block">
                  To
                </label>
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="h-8 text-xs w-40 rounded-lg"
                />
              </div>
              <Button
                type="button"
                size="sm"
                className="h-8 text-xs rounded-lg"
                disabled={loading}
                onClick={() => loadRankings("custom", fromDate, toDate, false)}
              >
                Apply Date Range
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive flex items-center gap-3 text-sm">
          <AlertCircle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-2xl bg-muted/40 animate-pulse border border-border/60"
            />
          ))}
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM (2nd Left — 1st Center — 3rd Right) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-3">
            <div className="order-2 md:order-1">{renderPodiumCard(top3.second, 2)}</div>
            <div ref={firstPlaceRef} className="order-1 md:order-2">
              {renderPodiumCard(top3.first, 1)}
            </div>
            <div className="order-3 md:order-3">{renderPodiumCard(top3.third, 3)}</div>
          </div>

          {/* FULL RANKINGS TABLE */}
          <Card className="border-border/70 shadow-xs rounded-2xl overflow-hidden">
            <CardHeader className="pb-3 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                  <Trophy className="size-4 text-amber-500" />
                  PM &amp; Tech Ratings Leaderboard ({filteredRankings.length})
                </CardTitle>
                <CardDescription className="text-xs">
                  PM: Sum of Stars ÷ Scoped Systems (attributed to handling PM) &bull; Tech: Stars from resolved tickets
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[11px] font-mono self-start sm:self-auto">
                {periodLabel}
              </Badge>
            </CardHeader>

            <CardContent className="p-0">
              {filteredRankings.length === 0 ? (
                <div className="p-10 text-center text-xs text-muted-foreground">
                  No PM or Tech Support members match your current filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow>
                        <TableHead className="w-20 text-center">Rank</TableHead>
                        <TableHead>PM / Tech Support</TableHead>
                        <TableHead>Systems / Scope</TableHead>
                        <TableHead className="text-center">Rated Tickets</TableHead>
                        <TableHead className="text-right pr-6">Total Stars</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRankings.map((pm) => {
                        const globalIndex = (data?.rankings || []).findIndex(
                          (item) => item.id === pm.id
                        );
                        const rank = globalIndex + 1;

                        const rowBg =
                          rank === 1
                            ? "bg-amber-500/8 hover:bg-amber-500/12 border-l-4 border-l-amber-400"
                            : rank === 2
                            ? "bg-slate-500/6 hover:bg-slate-500/10 border-l-4 border-l-slate-400"
                            : rank === 3
                            ? "bg-orange-500/6 hover:bg-orange-500/10 border-l-4 border-l-orange-400"
                            : "hover:bg-muted/30";

                        return (
                          <TableRow key={pm.id} className={`transition-colors ${rowBg}`}>
                            <TableCell className="text-center">
                              {rank === 1 ? (
                                <span className="inline-flex size-8 items-center justify-center rounded-full bg-amber-400 text-amber-950 font-black text-xs shadow-xs">
                                  1
                                </span>
                              ) : rank === 2 ? (
                                <span className="inline-flex size-8 items-center justify-center rounded-full bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-white font-black text-xs shadow-xs">
                                  2
                                </span>
                              ) : rank === 3 ? (
                                <span className="inline-flex size-8 items-center justify-center rounded-full bg-orange-400 text-orange-950 font-black text-xs shadow-xs">
                                  3
                                </span>
                              ) : (
                                <span className="text-xs font-bold text-muted-foreground font-mono">
                                  {rank}
                                </span>
                              )}
                            </TableCell>

                            <TableCell>
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Avatar className="size-8 border border-border shrink-0">
                                  <AvatarImage src={pm.avatarUrl || undefined} alt={pm.name} />
                                  <AvatarFallback className="text-[11px] font-bold bg-primary/10 text-primary">
                                    {getInitials(pm.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-sm font-semibold text-foreground truncate">
                                      {pm.name}
                                    </p>
                                    <Badge
                                      variant="outline"
                                      className={`text-[9px] uppercase font-mono py-0 shrink-0 ${
                                        pm.role === "TECH"
                                          ? "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300"
                                          : "border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300"
                                      }`}
                                    >
                                      {pm.role === "TECH" ? "Tech" : "PM"}
                                    </Badge>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground truncate">
                                    {pm.email}
                                  </p>
                                </div>
                              </div>
                            </TableCell>

                            <TableCell>
                              <div className="flex flex-wrap items-center gap-1 max-w-xs">
                                {pm.systems.length > 0 ? (
                                  pm.systems.map((sys) => (
                                    <Badge
                                      key={sys.id}
                                      variant="secondary"
                                      className="text-[10px] font-medium"
                                      title={`${sys.stars} stars from ${sys.ratedTicketsCount} ticket(s)`}
                                    >
                                      {sys.name}
                                      {sys.stars > 0 && (
                                        <span className="ml-1 text-amber-600 dark:text-amber-400 font-mono">
                                          ({sys.stars}★)
                                        </span>
                                      )}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-xs text-muted-foreground">Unassigned</span>
                                )}
                              </div>
                            </TableCell>

                            <TableCell className="text-center">
                              <div className="flex flex-col items-center">
                                <span className="text-xs font-bold font-mono text-foreground">
                                  {pm.ratedTicketsCount}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                  {pm.role === "TECH"
                                    ? `${pm.rawStars}★ resolved`
                                    : `${pm.rawStars}★ ÷ ${pm.scopeCount || 1} sys`}
                                </span>
                              </div>
                            </TableCell>

                            <TableCell className="text-right pr-6">
                              <div className="inline-flex items-center justify-end gap-1.5 font-mono font-black text-base text-amber-600 dark:text-amber-400">
                                <Star className="size-4 fill-amber-400 text-amber-500 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                                <span>{pm.totalStars.toFixed(2)}</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
