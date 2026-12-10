import { z } from "zod";

const profileFields = z.object({
  full_name: z.string().trim().min(2).max(100),
  headline: z.string().trim().max(160),
  sector: z.string().trim().max(100),
  city: z.string().trim().max(100),
  can_help_with: z.string().trim().max(1000),
  looking_for: z.string().trim().max(1000),
  linkedin_url: z.string().trim().max(300)
    .transform((value) => value ? validLinkedIn(value) : "")
    .pipe(z.string().max(300)),
  whatsapp_phone: z.string().trim().max(40)
    .transform((value) => {
      if (!value) return "";
      const digits = cleanWhatsApp(value);
      return digits ? `+${digits}` : null;
    })
    .pipe(z.string()),
  show_whatsapp: z.boolean(),
  newsletter_opt_in: z.boolean(),
});

const hasWhatsAppForSharing = (profile: { show_whatsapp: boolean; whatsapp_phone: string }) =>
  !profile.show_whatsapp || Boolean(profile.whatsapp_phone);

export const profileSchema = profileFields.refine(hasWhatsAppForSharing, { path: ["whatsapp_phone"] });
export const editableProfileSchema = profileFields.omit({ newsletter_opt_in: true })
  .refine(hasWhatsAppForSharing, { path: ["whatsapp_phone"] });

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
  return `https://wa.me/${phone.replace(/^\+/, "")}?text=${message}`;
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
  const input = value.trim();
  if (!input || /[\s\\]/.test(input) || input.startsWith("/")) return null;
  try {
    const url = new URL(`https://${input.replace(/^https?:\/\//i, "")}`);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com")) ? url.href : null;
  } catch {
    return null;
  }
}

export function cleanWhatsApp(value: string) {
  const input = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, "").replace(/^00/, "");
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : null;
}

export function formatWhatsApp(value: string) {
  const digits = cleanWhatsApp(value);
  return digits ? `+${digits}` : value;
}
