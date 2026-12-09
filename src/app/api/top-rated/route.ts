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

    // 4. Fetch rated tickets (including assigned_pm_id & resolved_by for exact attribution)
    const { data: ratedTickets, error: tErr } = await db
      .from("tickets")
      .select("id, system_type_id, assigned_pm_id, resolved_by, rating, rated_at, updated_at")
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

    const techUserIds = new Set(
      (rankedProfiles || []).filter((p) => p.role === "TECH").map((p) => p.id)
    );

    // 5. Compute per-PM & per-TECH score:
    // - TECH: Stars strictly from rated tickets resolved by this specific TECH user (resolved_by === member.id).
    // - PM: Stars from rated tickets handled by this PM (assigned_pm_id === member.id),
    //       or fallback to PM's scoped systems when assigned_pm_id is null (excluding tickets resolved by a TECH user),
    //       divided by the number of systems in the PM's scope.
    const rankings = (rankedProfiles || []).map((member) => {
      const isTech = member.role === "TECH";
      const scopeSource = isTech ? scopesByTech : scopesByPm;
      const scopeSet = new Set<string>(scopeSource.get(member.id) || []);
      if (scopeSet.size === 0 && member.assigned_system_type_id) {
        scopeSet.add(member.assigned_system_type_id);
      }

      const memberTickets = filteredTickets.filter((t) => {
        if (isTech) {
          return t.resolved_by === member.id;
        }
        // PM attribution: exact assigned_pm_id first; fallback to system scope if unassigned
        if (t.assigned_pm_id) {
          return t.assigned_pm_id === member.id;
        }
        if (t.resolved_by && techUserIds.has(t.resolved_by)) {
          return false;
        }
        return Boolean(t.system_type_id && scopeSet.has(t.system_type_id));
      });

      let rawStars = 0;
      let ratedTicketsCount = 0;
      let latestRatedAt: string | null = null;
      const perSystemAgg = new Map<string, { stars: number; count: number }>();

      for (const t of memberTickets) {
        const starVal = t.rating as number;
        rawStars += starVal;
        ratedTicketsCount += 1;

        const ts = t.rated_at || t.updated_at || null;
        if (
          ts &&
          (!latestRatedAt || new Date(ts).getTime() > new Date(latestRatedAt).getTime())
        ) {
          latestRatedAt = ts;
        }

        if (t.system_type_id) {
          const prev = perSystemAgg.get(t.system_type_id) || { stars: 0, count: 0 };
          perSystemAgg.set(t.system_type_id, {
            stars: prev.stars + starVal,
            count: prev.count + 1,
          });
        }
      }

      const scopedSystemIds = Array.from(
        new Set([...Array.from(scopeSet), ...Array.from(perSystemAgg.keys())])
      );
      const scopeCount = scopeSet.size;

      const systems = scopedSystemIds.map((sysId) => {
        const agg = perSystemAgg.get(sysId) || { stars: 0, count: 0 };
        return {
          id: sysId,
          name: systemNameById.get(sysId) || "Unknown System",
          stars: agg.stars,
          ratedTicketsCount: agg.count,
        };
      });

      const totalStars = isTech
        ? Number(rawStars.toFixed(2))
        : scopeCount > 0
        ? Number((rawStars / scopeCount).toFixed(2))
        : Number(rawStars.toFixed(2));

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
