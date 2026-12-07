"use server";

import { revalidatePath } from "next/cache";
import { editableProfileSchema } from "@/lib/member-profile";
import { requireMember } from "@/lib/supabase/membership";

export async function saveProfile(input: unknown) {
  const { supabase, user } = await requireMember();
  const result = editableProfileSchema.safeParse(input);
  if (!result.success) {
    const field = result.error.issues[0]?.path[0];
    const message = field === "whatsapp_phone"
      ? "Introduce un número con prefijo internacional para mostrar WhatsApp."
      : field === "linkedin_url" ? "Introduce una dirección válida de linkedin.com."
      : "Revisa los campos y asegúrate de indicar tu nombre.";
    return { success: false, message } as const;
  }

  const { data, error } = await supabase.from("profiles").update(result.data)
    .eq("id", user.id).select("id").maybeSingle();
  if (error || !data) return { success: false, message: "No pudimos guardar tu perfil." } as const;

  revalidatePath("/app/perfil");
  revalidatePath("/app/miembros");
  return { success: true, profile: result.data, message: "Perfil guardado." } as const;
}

export async function saveNewsletterPreference(enabled: unknown) {
  const { supabase, user } = await requireMember();
  if (typeof enabled !== "boolean") return false;

  const { data, error } = await supabase.from("profiles")
    .update({ newsletter_opt_in: enabled }).eq("id", user.id).select("id").maybeSingle();
  if (error || !data) return false;

  revalidatePath("/app/perfil");
  return true;
}
