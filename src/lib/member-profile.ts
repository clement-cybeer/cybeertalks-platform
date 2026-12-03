import { z } from "zod";

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  headline: z.string().trim().max(160),
  sector: z.string().trim().max(100),
  city: z.string().trim().max(100),
  can_help_with: z.string().trim().max(1000),
  looking_for: z.string().trim().max(1000),
  linkedin_url: z.string().trim().max(300).refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" &&
        !url.username && !url.password && !url.port &&
        (url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com"));
    } catch {
      return false;
    }
  }),
  whatsapp_phone: z.string().trim().max(40)
    .regex(/^\+?[\d\s().-]*$/)
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value === "" || /^[1-9]\d{6,14}$/.test(value)),
  show_whatsapp: z.boolean(),
  newsletter_opt_in: z.boolean(),
}).refine((profile) => !profile.show_whatsapp || Boolean(profile.whatsapp_phone), { path: ["whatsapp_phone"] });

export const emptyProfile = {
  full_name: "", headline: "", sector: "", city: "", can_help_with: "", looking_for: "",
  linkedin_url: "", whatsapp_phone: "", show_whatsapp: false, newsletter_opt_in: false,
  avatar_url: null,
};

export type MemberProfile = z.output<typeof profileSchema> & { avatar_url: string | null };

export type DirectoryMember = Pick<MemberProfile,
  "full_name" | "headline" | "sector" | "city" | "can_help_with" | "linkedin_url" | "avatar_url"
> & {
  id: string;
  whatsapp_phone: string | null;
};

export function createWhatsAppLink(phone: string, name: string) {
  const message = encodeURIComponent(`Hola ${name}, te escribo desde Cybeertalks`);
  return `https://wa.me/${phone}?text=${message}`;
}

export function googleAvatar(value: unknown) {
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      /^lh[0-9]+\.googleusercontent\.com$/.test(url.hostname) &&
      !url.port && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function validLinkedIn(value: string) {
  return value && profileSchema.shape.linkedin_url.safeParse(value).success ? value.trim() : null;
}

export function cleanWhatsApp(value: string) {
  const digits = value.replace(/\D/g, "");
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : null;
}
