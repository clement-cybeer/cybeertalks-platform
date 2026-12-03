import { NextResponse, type NextRequest } from "next/server";
import { resolveMembership, syncGoogleProfile } from "@/lib/supabase/membership";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  function redirectTo(path: string) {
    const response = NextResponse.redirect(new URL(path, request.url));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const code = request.nextUrl.searchParams.get("code");
  const flowId = request.nextUrl.searchParams.get("sb_flow_id") ?? undefined;
  const supabase = await createClient();

  if (code && supabase) {
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code, { flowId });
    if (!error && user) {
      try {
        const { allowed } = await resolveMembership(supabase, user);
        if (!allowed) return redirectTo("/acceso-pendiente");
        await syncGoogleProfile(user).catch(() => console.error("Could not sync Google profile"));
        return redirectTo("/app");
      } catch {
        return redirectTo("/login?error=membership");
      }
    }
  }

  return redirectTo("/login?error=callback");
}
