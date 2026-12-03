import { z } from "zod";

export const memberFilters = ["all", "trial", "expired", "inactive", "banned"] as const;
export type MemberFilter = (typeof memberFilters)[number];

export const memberFilterLabels: Record<MemberFilter, string> = {
  all: "Todos",
  trial: "En prueba",
  expired: "Prueba caducada",
  inactive: "Inactivos (+30 días)",
  banned: "Baneados",
};

export type AdminMember = {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  status: "active" | "trial" | "banned";
  role: "member" | "admin";
  last_seen_at: string | null;
  trial_ends_at: string | null;
};

export const memberChangeSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["activate", "extend_trial", "make_admin", "make_member", "ban"]),
});

export type MemberChange = z.infer<typeof memberChangeSchema>["action"];
