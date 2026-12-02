import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "./server";
import { isAdmin } from "./is-admin";

export async function requireUser() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  return { supabase, user };
}

export async function requireAdmin() {
  const { supabase, user } = await requireUser();
  if (!(await isAdmin(supabase, user))) redirect("/app");
  return user;
}
