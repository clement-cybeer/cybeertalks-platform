import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { z } from "zod";

export const audiences = ["all_opt_in", "active_only", "trial_only"] as const;
export type Audience = (typeof audiences)[number];

export const audienceLabels: Record<Audience, string> = {
  all_opt_in: "Todos los suscritos",
  active_only: "Miembros activos suscritos",
  trial_only: "Miembros en prueba suscritos",
};

export const campaignSchema = z.object({
  requestId: z.string().uuid(),
  subject: z.string().trim().min(2).max(150).regex(/^[^\r\n]+$/),
  body_markdown: z.string().trim().min(2).max(12000),
  audience: z.enum(audiences),
  mode: z.enum(["test", "campaign"]),
});

export type CampaignRecord = {
  id: string;
  subject: string;
  audience: Audience;
  recipients_count: number;
  sent_at: string | null;
  created_at: string;
  delivery_status: "sending" | "sent" | "failed" | "unknown";
};

export function renderNewsletterMarkdown(markdown: string) {
  return sanitizeHtml(marked.parse(markdown, { async: false }), {
    allowedTags: ["p", "h1", "h2", "h3", "h4", "strong", "em", "del", "ul", "ol", "li", "blockquote", "a", "pre", "code", "br", "hr"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));
}

export function formatNewsletter(subject: string, markdown: string, preferencesUrl: string) {
  const title = escapeHtml(subject);
  const preferences = escapeHtml(preferencesUrl);
  return {
    html: `<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>p,li{line-height:1.55} a{color:#f5b82e} h1,h2,h3,h4{color:#fff} pre{white-space:pre-wrap} blockquote{margin-left:0;padding-left:14px;border-left:2px solid #f5b82e}</style>
</head><body style="margin:0;padding:24px 12px;background:#0b0e26;color:#f8fafc;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#141838;border:1px solid #303452;border-radius:16px">
<tr><td style="padding:28px 28px 14px"><p style="margin:0;color:#f5b82e;font-weight:bold">Cybeertalks</p><h1 style="margin:14px 0 0;font-size:28px">${title}</h1></td></tr>
<tr><td style="padding:6px 28px 22px;overflow-wrap:anywhere">${renderNewsletterMarkdown(markdown)}</td></tr>
<tr><td style="border-top:1px solid #303452;padding:18px 28px;color:#b6bed6;font-size:14px;line-height:1.5">Puedes darte de baja en <a style="color:#f5b82e" href="${preferences}">Mi Perfil</a>, desactivando «Recibir la newsletter».</td></tr>
</table></td></tr></table></body></html>`,
    text: `${subject}\n\n${markdown}\n\nPara darte de baja, desactiva «Recibir la newsletter» en ${preferencesUrl}`,
  };
}
