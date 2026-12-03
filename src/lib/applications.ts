import { z } from "zod";

export const applicationStatuses = ["new", "call_pending", "trial", "member", "rejected"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  new: "Nueva",
  call_pending: "Llamada pendiente",
  trial: "En prueba",
  member: "Miembro",
  rejected: "Rechazada",
};

export const applicationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  occupation: z.string().trim().min(2).max(200),
  motivation: z.string().trim().min(5).max(3000),
  website: z.literal("").optional(),
  consent: z.literal(true),
});

export type Application = {
  id: string;
  name: string;
  email: string;
  occupation: string;
  motivation: string;
  status: ApplicationStatus;
  internal_notes: string;
  created_at: string;
};
