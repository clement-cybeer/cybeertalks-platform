import { z } from "zod";
import { requiredEnv } from "@/lib/env";
import { campaignSchema, formatNewsletter } from "@/lib/newsletters";
import { getResend } from "@/lib/resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMemberSession } from "@/lib/supabase/membership";

export const runtime = "nodejs";

function reply(message: string, status = 200) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return reply("Inicia sesión.", 401);
    if (!session.admin) return reply("Acceso restringido a administración.", 403);
    if (!request.headers.get("content-type")?.startsWith("application/json") ||
      request.headers.get("sec-fetch-site") === "cross-site") return reply("Solicitud inválida.", 400);

    const result = campaignSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return reply("Revisa el asunto, el cuerpo y la audiencia.", 400);
    const { requestId, subject, body_markdown, audience, mode } = result.data;
    const test = mode === "test";
    const missing = ["SITE_URL", "RESEND_API_KEY", "RESEND_FROM_EMAIL"].filter((key) => !process.env[key]?.trim());
    if (missing.length) {
      console.error("Newsletter configuration is incomplete", { missing });
      return reply(`Falta configurar ${missing.join(", ")} para enviar newsletters.`, 503);
    }
    const db = createAdminClient();
    const site = URL.parse(requiredEnv("SITE_URL"));
    if (!site || !["https:", "http:"].includes(site.protocol) || site.username || site.password) {
      return reply("Configura la URL pública de Cybeertalks antes de enviar.", 503);
    }
    const preferencesUrl = new URL("/app/perfil", site).href;
    const rendered = formatNewsletter(subject, body_markdown, preferencesUrl);
    const { client, fromEmail } = getResend();

    let recipients: string[];
    if (test) {
      if (!session.user.email_confirmed_at || !z.string().email().safeParse(session.user.email).success) {
        return reply("Confirma el email de tu cuenta de administración para recibir una prueba.", 400);
      }
      recipients = [session.user.email!];
    } else {
      const { data, error } = await db.rpc("newsletter_recipients", { segment: audience });
      if (error || !Array.isArray(data)) return reply("No pudimos consultar la audiencia.", 503);
      recipients = data.map((record: { email: string }) => record.email);
      if (!recipients.length) return reply("No hay destinatarios suscritos para esta audiencia.", 422);
    }

    const { data: reservation, error: reserveError } = await db.rpc("reserve_email_campaign", {
      campaign_id: requestId,
      campaign_subject: subject,
      campaign_body: body_markdown,
      segment: audience,
      recipient_total: recipients.length,
      sender_id: session.user.id,
      test_send: test,
    });
    if (reserveError) return reply("No pudimos registrar el envío.", 503);
    if (reservation === "quota") {
      return reply("El envío supera la cuota disponible de newsletters de hoy o de este mes. Prueba con una audiencia más pequeña.", 429);
    }
    if (reservation === "duplicate") {
      const { data: existing } = await db.from("email_campaigns").select("delivery_status").eq("id", requestId)
        .eq("sent_by", session.user.id).maybeSingle();
      if (existing?.delivery_status === "sent") return reply("Este envío ya fue aceptado por Resend.");
      return reply("Esta solicitud ya fue registrada. Consulta el estado del envío antes de volver a enviarlo.", 409);
    }
    if (reservation !== "reserved") return reply("No pudimos reservar el envío.", 503);

    const options = { idempotencyKey: `newsletter-${requestId}` };
    let status: "sent" | "failed" | "unknown" = "unknown";
    let providerLimited = false;
    let unverifiedDomain = false;
    let invalidCredentials = false;
    try {
      const emails = recipients.map((to) => ({
        from: fromEmail,
        to,
        subject: test ? `[Prueba] ${subject}` : subject,
        ...rendered,
      }));
      // A reservation permits at most 100 recipients, the maximum size of one Resend batch.
      const delivery = await client.batch.send(emails, { ...options, batchValidation: "strict" });
      if (delivery.error) {
        const code = delivery.error.statusCode;
        console.error("Resend rejected newsletter", { requestId, error: delivery.error });
        providerLimited = code === 429 || ["rate_limit_exceeded", "daily_quota_exceeded", "monthly_quota_exceeded"].includes(delivery.error.name);
        unverifiedDomain = /domain.*(?:not verified|unverified)|verify.*domain/i.test(delivery.error.message);
        invalidCredentials = ["invalid_api_key", "missing_api_key", "restricted_api_key"].includes(delivery.error.name);
        if (unverifiedDomain || invalidCredentials || providerLimited || (code && code >= 400 && code < 500 && code !== 409)) {
          status = "failed";
        }
      } else if (delivery.data?.data.length === recipients.length) {
        status = "sent";
      }
    } catch (error) {
      console.error("Email campaign delivery could not be confirmed", { requestId, error });
    }

    const { error: saveError } = await db.from("email_campaigns").update({
      delivery_status: status,
      sent_at: status === "sent" ? new Date().toISOString() : null,
    }).eq("id", requestId).eq("delivery_status", "sending");
    if (saveError || status === "unknown") {
      return reply("El envío quedó sin confirmar. Consulta el registro antes de repetirlo.", 503);
    }
    if (providerLimited) return reply("Resend ha alcanzado su límite de envío. Inténtalo más tarde.", 429);
    if (unverifiedDomain) return reply("Resend no ha verificado el dominio de RESEND_FROM_EMAIL. Verifícalo en Resend o usa un remitente de un dominio verificado.", 502);
    if (invalidCredentials) return reply("Resend rechazó la clave de envío. Revisa RESEND_API_KEY y sus permisos.", 502);
    if (status === "failed") return reply("Resend rechazó el envío. Revisa la configuración del remitente.", 502);

    return reply(test ? "Prueba enviada a tu correo." : `Campaña aceptada por Resend para ${recipients.length} destinatarios.`);
  } catch {
    return reply("El servicio de newsletter no está disponible en este momento.", 503);
  }
}
