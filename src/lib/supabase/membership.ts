import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getAdminEmails } from "@/lib/admin-emails";
import { canAccessProfile } from "@/lib/member-access";
import { googleAvatar } from "@/lib/member-profile";
import { createAdminClient } from "./admin";
import { createClient } from "./server";

export async function resolveMembership(supabase: SupabaseClient, user: User) {
  const { data: profile, error } = await supabase.from("profiles")
    .select("status, role, trial_ends_at").eq("id", user.id).maybeSingle();
  if (error) throw new Error("No se pudo consultar el perfil.");

  const allowlisted = Boolean(user.email && user.email_confirmed_at && getAdminEmails().includes(user.email.toLowerCase()));
  if (!profile && allowlisted) {
    const { error: insertError } = await createAdminClient().from("profiles")
      .upsert({ id: user.id }, { onConflict: "id", ignoreDuplicates: true });
    if (insertError) throw new Error("No se pudo crear el perfil de administración.");
  }

  const allowed = profile ? canAccessProfile(profile) : allowlisted;
  return { allowed, admin: allowed && (allowlisted || profile?.role === "admin") };
}

export async function syncGoogleProfile(user: User) {
  const google = user.identities?.find((identity) => identity.provider === "google")?.identity_data;
  if (!google) return;

  const name = typeof google.full_name === "string" ? google.full_name : google.name;
  const fullName = typeof name === "string" ? name.trim().slice(0, 100) : "";
  const avatar = googleAvatar(google.avatar_url ?? google.picture);
  if (!fullName && !avatar) return;

  const admin = createAdminClient();
  const updates = [];
  if (fullName) {
    updates.push(admin.from("profiles").update({ full_name: fullName })
      .eq("id", user.id).eq("full_name", ""));
  }
  if (avatar) {
    updates.push(admin.from("profiles").update({ avatar_url: avatar })
      .eq("id", user.id).or("avatar_url.is.null,avatar_url.eq."));
  }
  const results = await Promise.all(updates);
  if (results.some(({ error }) => error)) console.error("Could not sync Google profile");
}

export const getMemberSession = cache(async () => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;

  return { supabase, user, ...await resolveMembership(supabase, user) };
});

export async function requireMember() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  if (!session.allowed) redirect("/acceso-pendiente");
  return session;
}
