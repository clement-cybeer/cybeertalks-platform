import { z } from "zod";
import { getAdminEmails } from "@/lib/admin-emails";
import { applicationSchema } from "@/lib/applications";
import { getResend } from "@/lib/resend";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 16_384) {
    return Response.json({ message: "La solicitud es demasiado larga." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ message: "La solicitud no tiene un formato válido." }, { status: 400 });
  }

  const result = applicationSchema.safeParse(payload);
  if (!result.success) {
    return Response.json({ message: "Revisa los campos y marca la casilla de privacidad." }, { status: 400 });
  }

  const { name, email, occupation, motivation } = result.data;
  const admins = getAdminEmails();
  try {
    z.array(z.string().email()).min(1).parse(admins);
    const { client, fromEmail } = getResend();
    const supabaseAdmin = createAdminClient();
    const { data, error } = await supabaseAdmin
      .from("applications")
      .insert({ name, email, occupation, motivation })
      .select("id, consent_at")
      .single();

    if (error) {
      console.error("Could not save application", error.code);
      return Response.json({ message: "No pudimos guardar tu solicitud. Inténtalo de nuevo." }, { status: 503 });
    }

    const messages = await Promise.allSettled([
      client.emails.send({
        from: fromEmail,
        to: email,
        subject: "Hemos recibido tu solicitud para Cybeertalks",
        text: `Hola, ${name}. Ya tenemos tu solicitud. Te escribiremos para charlar un rato y contarte cómo funciona el bar. ¡Hasta pronto!\n\nCybeertalks`,
      }, { idempotencyKey: `application/${data.id}/confirmation` }),
      client.emails.send({
        from: fromEmail,
        to: admins,
        replyTo: email,
        subject: "Nueva solicitud de entrada en Cybeertalks",
        text: [
          `Solicitud: ${data.id}`, `Nombre: ${name}`, `Email: ${email}`,
          `Ocupación: ${occupation}`, `Motivación: ${motivation}`,
          `Consentimiento de privacidad: ${data.consent_at}`,
        ].join("\n\n"),
      }, { idempotencyKey: `application/${data.id}/admin-notice` }),
    ]);

    for (const [index, delivery] of messages.entries()) {
      if (delivery.status === "rejected" || delivery.value.error) {
        console.error("Application notification failed", data.id, index);
      }
    }

    return Response.json({
      message: "¡Solicitud recibida! Te escribiremos para hablar contigo.",
    }, { status: 201 });
  } catch {
    console.error("Application service unavailable");
    return Response.json({ message: "El formulario no está disponible en este momento." }, { status: 503 });
  }
}
