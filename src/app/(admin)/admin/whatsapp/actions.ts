"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { whatsappGroupSchema } from "@/lib/whatsapp-groups";

const versionSchema = z.object({ id: z.string().uuid(), updatedAt: z.string().datetime({ offset: true }) });
const failure = { success: false, message: "No pudimos completar el cambio. Inténtalo de nuevo." };
const conflict = { success: false, message: "El grupo cambió. Revisa la versión actual y vuelve a intentarlo." };

function refreshGroups() {
  revalidatePath("/admin/whatsapp");
  revalidatePath("/app/whatsapp");
}

export async function saveGroup(input: unknown, version: unknown) {
  await requireAdmin();
  const fields = whatsappGroupSchema.safeParse(input);
  const current = versionSchema.nullable().safeParse(version);
  if (!fields.success || !current.success) {
    return { success: false, message: "Revisa los campos y el enlace de invitación de WhatsApp." };
  }

  try {
    const groups = createAdminClient().from("whatsapp_groups");
    const { data, error } = current.data
      ? await groups.update(fields.data)
        .eq("id", current.data.id).eq("updated_at", current.data.updatedAt).select("id").maybeSingle()
      : await groups.insert(fields.data).select("id").single();
    if (error) return failure;
    refreshGroups();
    return data ? { success: true, message: current.data ? "Grupo actualizado." : "Grupo creado." } : conflict;
  } catch {
    return failure;
  }
}

export async function deleteGroup(version: unknown) {
  await requireAdmin();
  const current = versionSchema.safeParse(version);
  if (!current.success) return failure;

  try {
    const { data, error } = await createAdminClient().from("whatsapp_groups").delete()
      .eq("id", current.data.id).eq("updated_at", current.data.updatedAt).select("id").maybeSingle();
    if (error) return failure;
    refreshGroups();
    return data ? { success: true, message: "Grupo eliminado." } : conflict;
  } catch {
    return failure;
  }
}
