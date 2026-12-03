import { canAccessProfile } from "@/lib/member-access";
import { getAdminEmails } from "@/lib/admin-emails";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function isAdmin(supabase: SupabaseClient, user: User) {
  const email = user.email?.toLowerCase();
  const allowlisted = Boolean(email && user.email_confirmed_at && getAdminEmails().includes(email));

  const { data, error } = await supabase
    .from("profiles")
    .select("role, status, trial_ends_at")
    .eq("id", user.id)
    .maybeSingle();

  return !error && (data ? canAccessProfile(data) && (allowlisted || data.role === "admin") : allowlisted);
}
