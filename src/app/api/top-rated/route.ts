import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  subWeeks,
  startOfMonth,
  endOfMonth,
} from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .single();

    if (
      !currentProfile ||
      (currentProfile.role !== "ADMIN" &&
        currentProfile.role !== "PM" &&
        currentProfile.role !== "DEV" &&
        currentProfile.role !== "TECH")
    ) {
      return NextResponse.json(
        { error: "Forbidden: Top Rated is restricted to PM, TECH, DEV, and ADMIN." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "this_month"; // today | this_week | last_week | this_month | all_time | custom
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const now = new Date();
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (range === "today") {
      startDate = startOfDay(now);
      endDate = endOfDay(now);
    } else if (range === "this_week") {
      startDate = startOfWeek(now, { weekStartsOn: 1 });
      endDate = endOfWeek(now, { weekStartsOn: 1 });
    } else if (range === "last_week") {
      const lastWeek = subWeeks(now, 1);
      startDate = startOfWeek(lastWeek, { weekStartsOn: 1 });
      endDate = endOfWeek(lastWeek, { weekStartsOn: 1 });
    } else if (range === "this_month") {
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
    } else if (range === "custom") {
      if (fromParam) {
        const parsedFrom = new Date(`${fromParam}T00:00:00`);
        if (!Number.isNaN(parsedFrom.getTime())) {
          startDate = startOfDay(parsedFrom);
        }
      }
      if (toParam) {
        const parsedTo = new Date(`${toParam}T23:59:59.999`);
        if (!Number.isNaN(parsedTo.getTime())) {
          endDate = endOfDay(parsedTo);
        }
      }
    }
    // all_time leaves startDate and endDate null

    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createSupabaseAdminClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY,
          { auth: { autoRefreshToken: false, persistSession: false } }
        )
      : supabase;

    // 1. Fetch all PM and TECH profiles
    const { data: rankedProfiles, error: profileErr } = await db
      .from("profiles")
      .select("id, full_name, email, avatar_url, role, assigned_system_type_id")
      .in("role", ["PM", "TECH"]);

    if (profileErr) {
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    // 2. Fetch all system types
    const { data: systemTypes, error: stErr } = await db
      .from("system_types")
      .select("id, name");

    if (stErr) {
      return NextResponse.json({ error: stErr.message }, { status: 500 });
    }

    const systemNameById = new Map<string, string>();
    for (const s of systemTypes || []) {
      systemNameById.set(s.id, s.name);
    }

    // 3. Fetch PM and TECH scopes
    const [{ data: pmScopes }, { data: techScopes }] = await Promise.all([
      db.from("pm_system_scopes").select("pm_id, system_type_id"),
      db.from("tech_system_scopes").select("tech_id, system_type_id"),
    ]);

    const scopesByPm = new Map<string, Set<string>>();
    for (const row of pmScopes || []) {
      if (!scopesByPm.has(row.pm_id)) {
        scopesByPm.set(row.pm_id, new Set());
      }
      scopesByPm.get(row.pm_id)!.add(row.system_type_id);
    }

    const scopesByTech = new Map<string, Set<string>>();
    for (const row of techScopes || []) {
      if (!scopesByTech.has(row.tech_id)) {
        scopesByTech.set(row.tech_id, new Set());
      }
      scopesByTech.get(row.tech_id)!.add(row.system_type_id);
    }

    // 4. Fetch rated tickets
    const { data: ratedTickets, error: tErr } = await db
      .from("tickets")
      .select("id, system_type_id, rating, rated_at, updated_at")
      .not("rating", "is", null);

    if (tErr) {
      return NextResponse.json({ error: tErr.message }, { status: 500 });
    }

    // Filter rated tickets by selected date range (using rated_at, fallback to updated_at)
    const filteredTickets = (ratedTickets || []).filter((t) => {
      if (typeof t.rating !== "number" || t.rating < 1 || t.rating > 5) return false;
      const tsRaw = t.rated_at || t.updated_at;
      if (!tsRaw) return !startDate && !endDate;
      const ts = new Date(tsRaw).getTime();
      if (startDate && ts < startDate.getTime()) return false;
      if (endDate && ts > endDate.getTime()) return false;
      return true;
    });

    // Aggregate stars & rated ticket count per system_type_id
    const starsBySystem = new Map<string, { stars: number; count: number; latestAt: string | null }>();
    for (const t of filteredTickets) {
      if (!t.system_type_id) continue;
      const prev = starsBySystem.get(t.system_type_id) || { stars: 0, count: 0, latestAt: null };
      const ts = t.rated_at || t.updated_at || null;
      const nextLatest =
        !prev.latestAt || (ts && new Date(ts).getTime() > new Date(prev.latestAt).getTime())
          ? ts
          : prev.latestAt;

      starsBySystem.set(t.system_type_id, {
        stars: prev.stars + (t.rating as number),
        count: prev.count + 1,
        latestAt: nextLatest,
      });
    }

    // 5. Compute per-PM & per-TECH score:
    // Sum of stars across each system in user's scope / Number of systems in user's scope
    const rankings = (rankedProfiles || []).map((member) => {
      const scopeSource = member.role === "TECH" ? scopesByTech : scopesByPm;
      const scopeSet = new Set<string>(scopeSource.get(member.id) || []);
      if (scopeSet.size === 0 && member.assigned_system_type_id) {
        scopeSet.add(member.assigned_system_type_id);
      }

      const scopedSystemIds = Array.from(scopeSet);
      const scopeCount = scopedSystemIds.length;

      let rawStars = 0;
      let ratedTicketsCount = 0;
      let latestRatedAt: string | null = null;

      const systems = scopedSystemIds.map((sysId) => {
        const agg = starsBySystem.get(sysId) || { stars: 0, count: 0, latestAt: null };
        rawStars += agg.stars;
        ratedTicketsCount += agg.count;
        if (
          agg.latestAt &&
          (!latestRatedAt || new Date(agg.latestAt).getTime() > new Date(latestRatedAt).getTime())
        ) {
          latestRatedAt = agg.latestAt;
        }
        return {
          id: sysId,
          name: systemNameById.get(sysId) || "Unknown System",
          stars: agg.stars,
          ratedTicketsCount: agg.count,
        };
      });

      const totalStars = scopeCount > 0 ? Number((rawStars / scopeCount).toFixed(2)) : 0;
      const avgPerTicket =
        ratedTicketsCount > 0 ? Number((rawStars / ratedTicketsCount).toFixed(1)) : null;

      return {
        id: member.id,
        name: member.full_name || member.email.split("@")[0],
        email: member.email,
        role: member.role as "PM" | "TECH",
        avatarUrl: member.avatar_url || null,
        scopeCount,
        systems,
        rawStars,
        totalStars,
        ratedTicketsCount,
        avgPerTicket,
        latestRatedAt,
      };
    });

    // Sort highest totalStars first, tie-break by ratedTicketsCount, rawStars, then name
    rankings.sort(
      (a, b) =>
        b.totalStars - a.totalStars ||
        b.ratedTicketsCount - a.ratedTicketsCount ||
        b.rawStars - a.rawStars ||
        a.name.localeCompare(b.name)
    );

    const totalStarsPool = Number(
      rankings.reduce((acc, item) => acc + item.totalStars, 0).toFixed(2)
    );

    return NextResponse.json({
      range,
      period: {
        startDate: startDate ? startDate.toISOString() : null,
        endDate: endDate ? endDate.toISOString() : null,
      },
      summary: {
        totalPms: rankings.length,
        totalRatedTickets: filteredTickets.length,
        totalStarsPool,
      },
      rankings,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load Top Rated rankings" },
      { status: 500 }
    );
  }
}
