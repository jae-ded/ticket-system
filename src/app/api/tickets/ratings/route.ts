import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("tickets")
      .select("id, ticket_number, title, updated_at, system_types(name)")
      .eq("client_id", user.id)
      .eq("status", "RESOLVED")
      .is("rating", null)
      .order("updated_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const pendingTickets = (data || []).map((t) => ({
      id: t.id,
      ticket_number: t.ticket_number,
      title: t.title,
      updated_at: t.updated_at,
      system_name:
        (t.system_types as unknown as { name?: string } | null)?.name || "System",
    }));

    return NextResponse.json({ tickets: pendingTickets });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load pending ratings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const ticketId = typeof body?.ticketId === "string" ? body.ticketId : "";
    const rating = Number(body?.rating);

    if (!ticketId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Valid ticketId and integer rating (1-5) are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("submit_ticket_rating", {
      target_ticket_id: ticketId,
      new_rating: rating,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const updated = Array.isArray(data) ? data[0] : data;
    if (!updated) {
      return NextResponse.json(
        { error: "Ticket could not be rated (already rated or not eligible)." },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, rating: updated });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit rating" },
      { status: 500 }
    );
  }
}
