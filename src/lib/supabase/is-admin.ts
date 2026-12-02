import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function isAdmin(supabase: SupabaseClient, user: User) {
  const email = user.email?.toLowerCase();
  const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((address) => address.trim().toLowerCase());

  if (email && allowedEmails.includes(email)) return true;

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return !error && data?.role === "admin";
}
