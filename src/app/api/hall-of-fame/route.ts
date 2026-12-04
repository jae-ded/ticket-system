import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { startOfWeek, endOfWeek, subWeeks, startOfMonth, endOfMonth } from "date-fns";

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

    // Role check: Only DEV, PM, and ADMIN can access Hall of Fame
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
        { error: "Forbidden: Hall of Fame is restricted to DEV, PM, TECH, and ADMIN" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get("timeRange") || "this_week"; // this_week | last_week | this_month | all_time
    const now = new Date();
    const yearParam = searchParams.get("year");
    const selectedYear =
      yearParam && !Number.isNaN(Number(yearParam)) ? Number(yearParam) : now.getFullYear();

    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (timeRange === "this_week") {
      startDate = startOfWeek(now, { weekStartsOn: 1 });
      endDate = endOfWeek(now, { weekStartsOn: 1 });
    } else if (timeRange === "last_week") {
      const lastWeek = subWeeks(now, 1);
      startDate = startOfWeek(lastWeek, { weekStartsOn: 1 });
      endDate = endOfWeek(lastWeek, { weekStartsOn: 1 });
    } else if (timeRange === "this_month") {
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
    }
    // all_time leaves startDate and endDate as null

    // Use service-role client after verifying DEV/PM/ADMIN role so all staff see complete rankings (bypassing per-user ticket RLS)
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createSupabaseAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
      )
      : supabase;

    // 1. Fetch system types (categories)
    const { data: systemTypes, error: stError } = await db
      .from("system_types")
      .select("id, name, description");

    if (stError) {
      return NextResponse.json({ error: stError.message }, { status: 500 });
    }

    // 2. Fetch all PM profiles
    const { data: pmProfiles, error: pmError } = await db
      .from("profiles")
      .select("id, full_name, email, avatar_url, role, assigned_system_type_id")
      .eq("role", "PM");

    if (pmError) {
      return NextResponse.json({ error: pmError.message }, { status: 500 });
    }

    // 3. Fetch staff profiles (to know non-client commenters)
    const { data: staffProfiles } = await db
      .from("profiles")
      .select("id, role");
    const staffIdSet = new Set(
      (staffProfiles || [])
        .filter((p) => p.role !== "CLIENT")
        .map((p) => p.id)
    );

    // 4. Fetch tickets query with optional date bounds
    let ticketsQuery = db
      .from("tickets")
      .select("id, ticket_number, title, status, priority, system_type_id, assigned_pm_id, is_human_error, rating, created_at, updated_at");

    if (startDate) {
      ticketsQuery = ticketsQuery.gte("created_at", startDate.toISOString());
    }
    if (endDate) {
      ticketsQuery = ticketsQuery.lte("created_at", endDate.toISOString());
    }

    const { data: tickets, error: tError } = await ticketsQuery;

    if (tError) {
      return NextResponse.json({ error: tError.message }, { status: 500 });
    }

    const ticketList = tickets || [];
    const ticketIds = ticketList.map((t) => t.id);

    // 4b. Fetch rated tickets separately filtered by rated_at (so tickets created earlier but rated in this period still count)
    const { data: ratedTicketsRaw } = await db
      .from("tickets")
      .select("id, system_type_id, rating, rated_at, updated_at")
      .not("rating", "is", null);

    const ratedTicketsInPeriod = (ratedTicketsRaw || []).filter((t) => {
      if (typeof t.rating !== "number" || t.rating < 1 || t.rating > 5) return false;
      if (!startDate && !endDate) return true;
      const tsRaw = t.rated_at || t.updated_at;
      if (!tsRaw) return false;
      const ts = new Date(tsRaw).getTime();
      if (startDate && ts < startDate.getTime()) return false;
      if (endDate && ts > endDate.getTime()) return false;
      return true;
    });

    // 5. Fetch first comments for these tickets to calculate first response time
    const commentsByTicket: Record<string, { created_at: string; user_id: string }[]> = {};
    if (ticketIds.length > 0) {
      const { data: comments } = await db
        .from("ticket_comments")
        .select("ticket_id, user_id, created_at")
        .in("ticket_id", ticketIds)
        .order("created_at", { ascending: true });

      if (comments) {
        for (const c of comments) {
          if (!commentsByTicket[c.ticket_id]) {
            commentsByTicket[c.ticket_id] = [];
          }
          commentsByTicket[c.ticket_id].push(c);
        }
      }
    }

    // Helper: calculate first response time in minutes for a ticket
    // by any staff member, or by a specific PM
    const getFirstResponseMinutes = (
      ticketCreatedAt: string,
      tComments: { created_at: string; user_id: string }[] | undefined,
      targetUserId?: string
    ): number | null => {
      if (!tComments || tComments.length === 0) return null;
      const ticketCreatedTime = new Date(ticketCreatedAt).getTime();

      for (const c of tComments) {
        // If targeting a specific PM, check if comment is by target PM
        if (targetUserId) {
          if (c.user_id === targetUserId) {
            const commentTime = new Date(c.created_at).getTime();
            const diffMin = Math.max(0, Math.round((commentTime - ticketCreatedTime) / (1000 * 60)));
            return diffMin;
          }
        } else {
          // Any staff member
          if (staffIdSet.has(c.user_id)) {
            const commentTime = new Date(c.created_at).getTime();
            const diffMin = Math.max(0, Math.round((commentTime - ticketCreatedTime) / (1000 * 60)));
            return diffMin;
          }
        }
      }
      return null;
    };

    // Helper: calculate resolution time in hours for resolved tickets
    const getResolutionHours = (
      status: string,
      createdAt: string,
      updatedAt: string
    ): number | null => {
      if (status !== "RESOLVED") return null;
      const createdTime = new Date(createdAt).getTime();
      const updatedTime = new Date(updatedAt).getTime();
      const diffHours = Math.max(0, Number(((updatedTime - createdTime) / (1000 * 60 * 60)).toFixed(1)));
      return diffHours;
    };

    // ==========================================
    // A. CALCULATE PER CATEGORY (SYSTEM TYPE)
    // ==========================================
    const categoryStats = (systemTypes || []).map((cat) => {
      const catTickets = ticketList.filter((t) => t.system_type_id === cat.id);
      const volume = catTickets.length;
      const bugVolume = catTickets.filter((t) => !t.is_human_error).length;

      // Response times
      const responseTimes: number[] = [];
      // Resolution times
      const resolutionTimes: number[] = [];

      for (const t of catTickets) {
        const respMin = getFirstResponseMinutes(t.created_at, commentsByTicket[t.id]);
        if (respMin !== null) {
          responseTimes.push(respMin);
        }

        const resHours = getResolutionHours(t.status, t.created_at, t.updated_at);
        if (resHours !== null) {
          resolutionTimes.push(resHours);
        }
      }

      const avgResponseMinutes =
        responseTimes.length > 0
          ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
          : null;

      const avgResolutionHours =
        resolutionTimes.length > 0
          ? Number(
            (
              resolutionTimes.reduce((a, b) => a + b, 0) /
              resolutionTimes.length
            ).toFixed(1)
          )
          : null;

      const resolvedCount = catTickets.filter((t) => t.status === "RESOLVED").length;

      const ratings = ratedTicketsInPeriod
        .filter((t) => t.system_type_id === cat.id)
        .map((t) => t.rating as number);
      const ratedCount = ratings.length;
      const avgRating =
        ratedCount > 0
          ? Number((ratings.reduce((a, b) => a + b, 0) / ratedCount).toFixed(1))
          : null;

      return {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        ticketVolume: volume,
        bugVolume,
        respondedCount: responseTimes.length,
        avgResponseMinutes,
        resolvedCount,
        avgResolutionHours,
        ratedCount,
        avgRating,
      };
    });

    // ==========================================
    // B. CALCULATE PER PM
    // ==========================================
    const { data: pmScopes } = await db
      .from("pm_system_scopes")
      .select("pm_id, system_type_id");

    const scopesByPm: Record<string, Set<string>> = {};
    if (pmScopes) {
      for (const s of pmScopes) {
        if (!scopesByPm[s.pm_id]) scopesByPm[s.pm_id] = new Set();
        scopesByPm[s.pm_id].add(s.system_type_id);
      }
    }

    const pmStats = (pmProfiles || []).map((pm) => {
      const pmScopeSet = scopesByPm[pm.id] || new Set(pm.assigned_system_type_id ? [pm.assigned_system_type_id] : []);
      const pmTickets = ticketList.filter(
        (t) =>
          t.assigned_pm_id === pm.id ||
          (!t.assigned_pm_id && pmScopeSet.has(t.system_type_id))
      );

      const volume = pmTickets.length;
      const bugVolume = pmTickets.filter((t) => !t.is_human_error).length;

      const responseTimes: number[] = [];
      const resolutionTimes: number[] = [];

      for (const t of pmTickets) {
        let respMin = getFirstResponseMinutes(t.created_at, commentsByTicket[t.id], pm.id);
        if (respMin === null) {
          respMin = getFirstResponseMinutes(t.created_at, commentsByTicket[t.id]);
        }
        if (respMin !== null) {
          responseTimes.push(respMin);
        }

        const resHours = getResolutionHours(t.status, t.created_at, t.updated_at);
        if (resHours !== null) {
          resolutionTimes.push(resHours);
        }
      }

      const avgResponseMinutes =
        responseTimes.length > 0
          ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
          : null;

      const avgResolutionHours =
        resolutionTimes.length > 0
          ? Number(
            (
              resolutionTimes.reduce((a, b) => a + b, 0) /
              resolutionTimes.length
            ).toFixed(1)
          )
          : null;

      const resolvedCount = pmTickets.filter((t) => t.status === "RESOLVED").length;

      const assignedCategoryNames = (systemTypes || [])
        .filter((s) => pmScopeSet.has(s.id))
        .map((s) => s.name);
      const assignedCategory = assignedCategoryNames.length > 0 ? assignedCategoryNames.join(", ") : "All Systems";

      return {
        id: pm.id,
        name: pm.full_name || pm.email.split("@")[0],
        email: pm.email,
        avatarUrl: pm.avatar_url,
        assignedCategory,
        ticketVolume: volume,
        bugVolume,
        respondedCount: responseTimes.length,
        avgResponseMinutes,
        resolvedCount,
        avgResolutionHours,
      };
    });

    // ==========================================
    // C. RANKINGS
    // ==========================================
    // 1. Fastest First Response (Lowest avgResponseMinutes)
    const categoryFastestResponse = [...categoryStats]
      .filter((c) => c.avgResponseMinutes !== null)
      .sort((a, b) => (a.avgResponseMinutes ?? Infinity) - (b.avgResponseMinutes ?? Infinity));

    const pmFastestResponse = [...pmStats]
      .filter((p) => p.avgResponseMinutes !== null)
      .sort((a, b) => (a.avgResponseMinutes ?? Infinity) - (b.avgResponseMinutes ?? Infinity));

    // 2. Lowest Bug Volume / Cleanest (excludes Human Error / Assistance Only tickets)
    // Fewest actual bugs filed is ranked #1 (indicates greatest stability & highest quality)
    const categoryLowestVolume = [...categoryStats].sort(
      (a, b) => a.bugVolume - b.bugVolume || a.ticketVolume - b.ticketVolume
    );
    const pmLowestVolume = [...pmStats].sort(
      (a, b) => a.bugVolume - b.bugVolume || a.ticketVolume - b.ticketVolume
    );

    // 3. Fastest Resolution (Lowest avgResolutionHours)
    const categoryFastestResolution = [...categoryStats]
      .filter((c) => c.avgResolutionHours !== null)
      .sort((a, b) => (a.avgResolutionHours ?? Infinity) - (b.avgResolutionHours ?? Infinity));

    // 4. Highest Client Rating per System/Project (Highest avgRating, tie-break by ratedCount)
    const categoryHighestRated = [...categoryStats]
      .filter((c) => c.avgRating !== null)
      .sort(
        (a, b) =>
          (b.avgRating ?? 0) - (a.avgRating ?? 0) ||
          b.ratedCount - a.ratedCount
      );

    const pmFastestResolution = [...pmStats]
      .filter((p) => p.avgResolutionHours !== null)
      .sort((a, b) => (a.avgResolutionHours ?? Infinity) - (b.avgResolutionHours ?? Infinity));

    // Summary counts
    const totalTicketsInPeriod = ticketList.length;
    const resolvedInPeriod = ticketList.filter((t) => t.status === "RESOLVED").length;

    // ==========================================
    // D. YEARLY TICKET TRENDS (PER SYSTEM & PER PM)
    // ==========================================
    const { data: allTicketsForYearly } = await db
      .from("tickets")
      .select("id, system_type_id, assigned_pm_id, created_at");

    const allYearlyTickets = allTicketsForYearly || [];
    const yearsSet = new Set<number>([now.getFullYear(), selectedYear]);
    for (const t of allYearlyTickets) {
      if (t.created_at) {
        const y = new Date(t.created_at).getFullYear();
        if (!Number.isNaN(y)) yearsSet.add(y);
      }
    }
    const availableYears = Array.from(yearsSet).sort((a, b) => b - a);

    const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const yearTickets = allYearlyTickets.filter(
      (t) => t.created_at && new Date(t.created_at).getFullYear() === selectedYear
    );

    const systemSeries = (systemTypes || []).map((s) => ({
      id: s.id,
      name: s.name,
    }));

    const systemMonthlyData = monthLabels.map((month, monthIdx) => {
      const row: Record<string, string | number> = { month };
      const monthTickets = yearTickets.filter(
        (t) => new Date(t.created_at).getMonth() === monthIdx
      );
      for (const s of systemSeries) {
        row[s.id] = monthTickets.filter((t) => t.system_type_id === s.id).length;
      }
      return row;
    });

    const pmSeries = (pmProfiles || []).map((pm) => ({
      id: pm.id,
      name: pm.full_name || pm.email.split("@")[0],
    }));

    const pmMonthlyData = monthLabels.map((month, monthIdx) => {
      const row: Record<string, string | number> = { month };
      const monthTickets = yearTickets.filter(
        (t) => new Date(t.created_at).getMonth() === monthIdx
      );
      for (const pm of pmProfiles || []) {
        const pmScopeSet =
          scopesByPm[pm.id] ||
          new Set(pm.assigned_system_type_id ? [pm.assigned_system_type_id] : []);
        row[pm.id] = monthTickets.filter(
          (t) =>
            t.assigned_pm_id === pm.id ||
            (!t.assigned_pm_id && pmScopeSet.has(t.system_type_id))
        ).length;
      }
      return row;
    });

    return NextResponse.json({
      timeRange,
      period: {
        startDate: startDate ? startDate.toISOString() : null,
        endDate: endDate ? endDate.toISOString() : null,
      },
      summary: {
        totalTickets: totalTicketsInPeriod,
        resolvedTickets: resolvedInPeriod,
        totalCategories: systemTypes?.length || 0,
        totalPms: pmProfiles?.length || 0,
      },
      categories: {
        stats: categoryStats,
        rankings: {
          fastestResponse: categoryFastestResponse,
          lowestVolume: categoryLowestVolume,
          fastestResolution: categoryFastestResolution,
          highestRated: categoryHighestRated,
        },
      },
      pms: {
        stats: pmStats,
        rankings: {
          fastestResponse: pmFastestResponse,
          lowestVolume: pmLowestVolume,
          fastestResolution: pmFastestResolution,
        },
      },
      yearlyTrends: {
        year: selectedYear,
        availableYears,
        bySystem: {
          series: systemSeries,
          data: systemMonthlyData,
        },
        byPm: {
          series: pmSeries,
          data: pmMonthlyData,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Internal Server Error" }, { status: 500 });
  }
}
