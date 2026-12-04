import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          const isRemembered = request.cookies.get("remember_me")?.value === "true";
          const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            const cookieOptions = {
              ...options,
              ...(isRemembered ? { maxAge: ONE_YEAR_SECONDS } : {}),
            };
            supabaseResponse.cookies.set(name, value, cookieOptions);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isProtectedPath =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/tickets") ||
    pathname.startsWith("/create-ticket") ||
    pathname.startsWith("/tech-support") ||
    pathname.startsWith("/admin-workplace") ||
    pathname.startsWith("/pm-workplace") ||
    pathname.startsWith("/dev-workplace") ||
    pathname.startsWith("/hall-of-fame") ||
    pathname.startsWith("/hall-of-shame") ||
    pathname.startsWith("/top-rated") ||
    pathname.startsWith("/pm-chat") ||
    pathname.startsWith("/dev-chat") ||
    pathname.startsWith("/tech-chat") ||
    pathname.startsWith("/staff-chat") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/settings");

  // If signed-in user has been deactivated, sign out and redirect to login
  if (user && isProtectedPath) {
    const { data: activeProfile } = await supabase
      .from("profiles")
      .select("is_active")
      .eq("id", user.id)
      .single();

    if (activeProfile && activeProfile.is_active === false) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.search = "?auth=login";
      const redirectResponse = NextResponse.redirect(url);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });
      redirectResponse.headers.set(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
      );
      redirectResponse.headers.set("Pragma", "no-cache");
      return redirectResponse;
    }
  }

  // If not logged in and attempting to access any protected route, redirect to /?auth=login
  if (!user && isProtectedPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "?auth=login";
    const redirectResponse = NextResponse.redirect(url);
    redirectResponse.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
    );
    redirectResponse.headers.set("Pragma", "no-cache");
    return redirectResponse;
  }

  // If already logged in and visiting /login or /?auth=login, redirect to /dashboard
  if (user && (pathname === "/login" || (pathname === "/" && request.nextUrl.searchParams.get("auth")))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Prevent back-forward cache (bfcache) on protected routes
  if (isProtectedPath) {
    supabaseResponse.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
    );
    supabaseResponse.headers.set("Pragma", "no-cache");
  }

  return supabaseResponse;
}
