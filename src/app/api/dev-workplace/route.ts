import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    // Dev sees bugs assigned to them; Admin hides tickets flagged as is_hidden_for_admin
    let query = supabase
      .from("tickets")
      .select("*, system_types(name), profiles:client_id(full_name, email)")
      .eq("assigned_dev_id", user.id)
      .order("created_at", { ascending: false });

    if (profile?.role === "ADMIN") {
      query = query.eq("is_hidden_for_admin", false);
    }

    const { data: tickets, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ tickets: tickets || [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch dev tasks" }, { status: 500 });
  }
}

