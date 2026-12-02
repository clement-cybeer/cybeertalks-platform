import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isAdmin } from "@/lib/supabase/is-admin";

export async function middleware(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.redirect(new URL("/login", request.url));

  let forwardedResponse = NextResponse.next({ request });
  const authHeaders = new Headers();
  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        const nextResponse = NextResponse.next({ request });
        for (const cookie of forwardedResponse.cookies.getAll()) {
          nextResponse.cookies.set(cookie);
        }
        for (const { name, value, options } of cookiesToSet) {
          nextResponse.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          authHeaders.set(name, value);
        }
        authHeaders.forEach((value, name) => nextResponse.headers.set(name, value));
        forwardedResponse = nextResponse;
      },
    },
  });

  function redirectTo(path: string) {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    for (const cookie of forwardedResponse.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return redirectTo("/login");

  const path = request.nextUrl.pathname;
  if ((path === "/admin" || path.startsWith("/admin/")) && !(await isAdmin(supabase, user))) {
    return redirectTo("/app");
  }

  return forwardedResponse;
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*"],
};
