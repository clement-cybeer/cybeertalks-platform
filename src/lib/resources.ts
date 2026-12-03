import { z } from "zod";

export const resourceCategories = ["plantilla", "charla", "guia", "herramienta"] as const;
export const resourceTypes = ["file", "video", "link"] as const;

export const categoryLabels = {
  plantilla: "Plantillas",
  charla: "Charlas",
  guia: "Guías",
  herramienta: "Herramientas",
} satisfies Record<(typeof resourceCategories)[number], string>;

export function youtubeId(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
    const [, route, id] = url.pathname.split("/");
    let key: string | null = null;
    if (url.hostname === "youtu.be") key = route;
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      if (route === "watch") key = url.searchParams.get("v");
      if (["embed", "shorts", "live"].includes(route)) key = id;
    }
    return key && /^[\w-]{11}$/.test(key) ? key : null;
  } catch {
    return null;
  }
}

export function secureLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export const resourceSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().min(2).max(1200),
  category: z.enum(resourceCategories),
  type: z.enum(resourceTypes),
  external_url: z.string().trim().max(2000),
  is_published: z.boolean(),
}).refine(({ type, external_url }) => type === "file" ||
  (type === "video" ? Boolean(youtubeId(external_url)) : Boolean(secureLink(external_url))));

export type Resource = Omit<z.output<typeof resourceSchema>, "external_url"> & {
  id: string;
  external_url: string | null;
  file_key: string | null;
  created_at: string;
};

export type ResourceCardData = Pick<Resource, "id" | "title" | "description" | "category" | "type" | "external_url">;

export function safeFilename(filename: string) {
  const clean = filename.normalize("NFKD").replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^[.-]+/, "").slice(0, 100);
  return clean || "archivo";
}

export const maxResourceBytes = 10 * 1024 * 1024;
