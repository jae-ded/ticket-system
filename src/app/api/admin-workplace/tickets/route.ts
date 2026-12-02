import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), supabase: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }), supabase: null };
  }

  return { error: null, supabase };
}

export async function GET() {
  try {
    const { error, supabase } = await requireAdmin();
    if (error || !supabase) return error;

    const { data: tickets, error: fetchError } = await supabase
      .from("tickets")
      .select(
        "id, ticket_number, title, status, priority, is_hidden_for_admin, created_at, system_types(name), profiles:client_id(full_name, email), dev:assigned_dev_id(full_name, email)"
      )
      .order("created_at", { ascending: false });

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 });
    }

    return NextResponse.json({ tickets: tickets || [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch admin tickets" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error, supabase } = await requireAdmin();
    if (error || !supabase) return error;

    const body = await request.json();
    const ticketId = String(body.ticketId ?? "").trim();
    const isHiddenForAdmin = Boolean(body.isHiddenForAdmin);

    if (!ticketId) {
      return NextResponse.json({ error: "ticketId is required" }, { status: 400 });
    }

    const { data, error: updateError } = await supabase
      .from("tickets")
      .update({
        is_hidden_for_admin: isHiddenForAdmin,
        updated_at: new Date().toISOString(),
      })
      .eq("id", ticketId)
      .select("id, is_hidden_for_admin")
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, ticket: data });
  } catch {
    return NextResponse.json({ error: "Failed to update ticket visibility" }, { status: 500 });
  }
}
