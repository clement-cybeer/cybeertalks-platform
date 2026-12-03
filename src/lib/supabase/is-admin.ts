import { getAdminEmails } from "@/lib/admin-emails";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function isAdmin(supabase: SupabaseClient, user: User) {
  const email = user.email?.toLowerCase();
  if (email && user.email_confirmed_at && getAdminEmails().includes(email)) return true;

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return !error && data?.role === "admin";
}
