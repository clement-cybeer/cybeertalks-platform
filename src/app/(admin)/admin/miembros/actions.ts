"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { DirectoryMember } from "@/lib/member-profile";
import { memberChangeSchema } from "@/lib/admin-members";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";

const failure = { success: false, message: "No pudimos actualizar al miembro." };

export async function changeMember(input: unknown) {
  const adminUser = await requireAdmin();
  const result = memberChangeSchema.safeParse(input);
  if (!result.success) return failure;
  const { id, action } = result.data;
  if (id === adminUser.id) return { success: false, message: "Tu propia cuenta no se puede modificar desde esta tabla." };

  try {
    const db = createAdminClient();
    let changed = false;
    if (action === "extend_trial") {
      const { data, error } = await db.rpc("extend_member_trial", { member_id: id });
      if (error) return failure;
      changed = data === true;
    } else {
      const patch = {
        activate: { status: "active", trial_ends_at: null },
        make_admin: { role: "admin" },
        make_member: { role: "member" },
        ban: { status: "banned" },
      }[action];

      let query = db.from("profiles").update(patch).eq("id", id).neq("status", "banned");
      if (action === "activate") query = query.eq("status", "trial");
      if (action === "make_admin") query = query.eq("role", "member");
      if (action === "make_member") query = query.eq("role", "admin");
      const { data, error } = await query.select("id").maybeSingle();
      if (error) return failure;
      changed = Boolean(data);
    }

    revalidatePath("/admin/miembros");
    revalidatePath("/app/miembros");
    return changed ? { success: true, message: "Miembro actualizado." }
      : { success: false, message: "El estado del miembro cambió. Revisa la fila actual." };
  } catch {
    return failure;
  }
}

export async function loadMemberCard(id: unknown): Promise<(DirectoryMember & { looking_for: string }) | null> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return null;

  const { data, error } = await createAdminClient().from("profiles")
    .select("id, full_name, headline, city, sector, can_help_with, looking_for, linkedin_url, avatar_url, whatsapp_phone, show_whatsapp")
    .eq("id", id).maybeSingle();
  if (error || !data) return null;
  const { show_whatsapp, whatsapp_phone, ...member } = data;
  return { ...member, whatsapp_phone: show_whatsapp ? whatsapp_phone : null };
}
