import { z } from "zod";

export const whatsappInviteSchema = z.string().trim()
  .max(400)
  .regex(/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(?:\?[^#\s]*)?$/, "Introduce un enlace de invitación de WhatsApp válido.")
  .transform((value) => new URL(value).origin + new URL(value).pathname);

export const whatsappGroupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  tag: z.string().trim().min(1).max(40),
  description: z.string().trim().min(2).max(800),
  invite_url: whatsappInviteSchema,
  sort_order: z.number().int().min(0).max(9999),
  is_active: z.boolean(),
});

export type WhatsAppGroup = z.output<typeof whatsappGroupSchema> & {
  id: string;
  updated_at: string;
};
