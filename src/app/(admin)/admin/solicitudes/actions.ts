"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { success: boolean; message: string };

const editableStatuses = z.enum(["new", "call_pending", "member", "rejected"]);
const updateSchema = z.object({
  id: z.string().uuid(),
  notes: z.string().trim().max(5000),
  status: editableStatuses.or(z.literal("trial")),
  currentStatus: editableStatuses.or(z.literal("trial")),
}).refine(({ status, currentStatus }) => status !== "trial" || currentStatus === "trial");

const failure: ActionResult = { success: false, message: "No se pudo completar el cambio. Inténtalo de nuevo." };

export async function saveApplication(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const result = updateSchema.safeParse(input);
  if (!result.success) return { success: false, message: "Revisa el estado y las notas." };
  const { id, notes, status, currentStatus } = result.data;

  try {
    const { data, error } = await createAdminClient().from("applications")
      .update({ internal_notes: notes, status })
      .eq("id", id)
      .eq("status", currentStatus)
      .select("id")
      .maybeSingle();
    if (error) return failure;
    if (!data) {
      revalidatePath("/admin/solicitudes");
      return { success: false, message: "El estado cambió. Revisa la versión actual y vuelve a guardar." };
    }
    revalidatePath("/admin/solicitudes");
    return { success: true, message: "Cambios guardados." };
  } catch {
    return failure;
  }
}

export async function approveApplication(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const result = z.string().uuid().safeParse(input);
  if (!result.success) return failure;

  try {
    const supabaseAdmin = createAdminClient();
    const { data: application, error } = await supabaseAdmin.from("applications")
      .select("id, email, status").eq("id", result.data).single();
    if (error || !application) return failure;
    if (application.status === "trial") {
      return { success: true, message: "La solicitud ya está en prueba." };
    }
    if (application.status !== "new" && application.status !== "call_pending") {
      return { success: false, message: "La solicitud debe estar pendiente para poder aprobarla." };
    }

    const { data: invitation, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(application.email);
    let userId = invitation?.user?.id;
    let usedExistingAccount = false;

    if (!userId && inviteError && ["email_exists", "user_already_exists"].includes(inviteError.code ?? "")) {
      const { data: existingUser, error: lookupError } = await supabaseAdmin.rpc("application_auth_user", {
        app_email: application.email,
      });
      if (lookupError || typeof existingUser !== "string") {
        return { success: false, message: "No se pudo confirmar la cuenta existente." };
      }
      userId = existingUser;
      usedExistingAccount = true;
    }
    if (!userId) return { success: false, message: "Supabase no pudo enviar la invitación." };

    const { error: approvalError } = await supabaseAdmin.rpc("approve_application", {
      app_id: application.id,
      invited_user_id: userId,
    });
    if (approvalError) {
      console.error("Invitation sent but approval could not be saved", application.id, approvalError.code);
      return { success: false, message: "La cuenta se gestionó en Supabase, pero el estado sigue pendiente. Reintenta la aprobación." };
    }

    revalidatePath("/admin/solicitudes");
    return {
      success: true,
      message: usedExistingAccount ? "Cuenta existente habilitada para la prueba. Si había una invitación previa, sigue vigente según Supabase." : "Invitación enviada. Prueba de 30 días activada.",
    };
  } catch {
    return failure;
  }
}
