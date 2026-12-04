import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { notifyAdmins } from "@/lib/notifications";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUPLICATE_EMAIL_ERROR =
  "This email is already registered. Please sign in instead.";

export async function POST(request: NextRequest) {
  try {
    // A role sent with the request is ignored: every new account starts as CLIENT, and only an admin can change it.
    const { email, password, fullName } = await request.json();

    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const normalizedFullName = String(fullName ?? "").trim();

    if (!normalizedEmail || !password || !normalizedFullName) {
      return NextResponse.json(
        { error: "Email, password, and full name are required." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // 1. Pre-check existing account case-insensitively in profiles (when service role key is available)
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const adminClient = createSupabaseAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
      );

      const { data: existingProfile } = await adminClient
        .from("profiles")
        .select("id, is_active")
        .ilike("email", normalizedEmail)
        .limit(1)
        .maybeSingle();

      if (existingProfile) {
        const errMsg =
          existingProfile.is_active === false
            ? "This email belongs to a deactivated account and cannot be used to register again."
            : DUPLICATE_EMAIL_ERROR;
        return NextResponse.json(
          { error: errMsg },
          { status: 409 }
        );
      }
    }

    const response = NextResponse.json({ success: true });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: normalizedFullName,
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (
        error.code === "user_already_exists" ||
        msg.includes("already registered") ||
        msg.includes("already exists")
      ) {
        return NextResponse.json(
          { error: DUPLICATE_EMAIL_ERROR },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // 2. Guard against Supabase's silent duplicate response when Email Confirmation is enabled
    if (
      !data.user ||
      (Array.isArray(data.user.identities) && data.user.identities.length === 0)
    ) {
      return NextResponse.json(
        { error: DUPLICATE_EMAIL_ERROR },
        { status: 409 }
      );
    }

    // Notify Admins of New Registered User
    try {
      await notifyAdmins({
        type: "USER_REGISTERED",
        title: "New User Registered",
        message: `${normalizedFullName} (${normalizedEmail}) registered as CLIENT`,
        actorId: data.user.id,
        actorName: normalizedFullName,
        actionUrl: `/admin-workplace?tab=users`,
        groupKey: `user-reg-${data.user.id || normalizedEmail}`,
      });
    } catch (notifErr) {
      console.error("Failed to notify admins of registration:", notifErr);
    }

    return NextResponse.json(
      { success: true, session: data.session, user: data.user, redirectPath: "/dashboard" },
      { headers: response.headers }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred during registration." },
      { status: 500 }
    );
  }
}

