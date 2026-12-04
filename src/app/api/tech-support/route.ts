import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .single();

    const userRole = profile?.role || "CLIENT";
    if (userRole !== "TECH" && userRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Tech Support access is restricted to TECH and ADMIN." },
        { status: 403 }
      );
    }

    // Determine scoped system_type_ids from tech_system_scopes
    let scopedSystemIds: string[] = [];
    let assignedSystems: { id: string; name: string }[] = [];

    if (userRole === "TECH") {
      const { data: techScopes } = await supabase
        .from("tech_system_scopes")
        .select("system_type_id, system_type:system_types(id, name)")
        .eq("tech_id", user.id);

      scopedSystemIds = (techScopes || []).map((s) => s.system_type_id);
      assignedSystems = (techScopes || [])
        .filter((s) => s.system_type)
        .map((s) => ({
          id: (s.system_type as unknown as { id: string; name: string }).id,
          name: (s.system_type as unknown as { id: string; name: string }).name,
        }));
    } else if (userRole === "ADMIN") {
      // Admin sees tickets across all systems currently scoped to Tech users (or all if none configured yet)
      const { data: allTechScopes } = await supabase
        .from("tech_system_scopes")
        .select("system_type_id");

      scopedSystemIds = Array.from(
        new Set((allTechScopes || []).map((s) => s.system_type_id))
      );
    }

    let query = supabase
      .from("tickets")
      .select("*, system_types(name), profiles:client_id(full_name, email)")
      .order("created_at", { ascending: false });

    if (scopedSystemIds.length > 0) {
      query = query.in("system_type_id", scopedSystemIds);
    }

    // Admin-hidden tickets are hidden strictly on Admin side (TECH users unaffected)
    if (userRole === "ADMIN") {
      query = query.eq("is_hidden_for_admin", false);
    }

    const { data: ticketRows, error: ticketErr } = await query;
    if (ticketErr) {
      return NextResponse.json({ error: ticketErr.message }, { status: 400 });
    }
    const tickets = ticketRows || [];

    // Fetch all active systems with choices (for transferring misrouted tickets)
    const { data: systemsData } = await supabase
      .from("system_types")
      .select("id, name, description, active, system_choices(id, label, description, active)")
      .eq("active", true)
      .order("name", { ascending: true });

    const { data: globalChoices } = await supabase
      .from("system_choices")
      .select("id, label, description, active")
      .is("system_type_id", null)
      .eq("active", true)
      .order("created_at", { ascending: true });

    const enrichedSystems = (systemsData || []).map((s: any) => {
      const systemSpecific = (s.system_choices || []).filter((c: any) => c.active !== false);
      const activeGlobals = (globalChoices || []).filter((c: any) => c.active !== false);
      return {
        ...s,
        system_choices: [...activeGlobals, ...systemSpecific],
      };
    });

    return NextResponse.json({
      tickets,
      systems: enrichedSystems,
      assignedSystems,
      userRole,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch Tech Support tickets" },
      { status: 500 }
    );
  }
}
