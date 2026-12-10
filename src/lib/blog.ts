import { z } from "zod";

export const postSchema = z.object({
  title: z.string().trim().min(2).max(150),
  excerpt: z.string().trim().min(2).max(320),
  content_markdown: z.string().trim().min(2).max(60000),
  is_published: z.boolean(),
});

export type Post = z.infer<typeof postSchema> & {
  content_format: "markdown" | "html";
  id: string;
  slug: string;
  cover_url: string | null;
  published_at: string | null;
  updated_at: string;
};

export function postSlug(title: string) {
  return title.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 80).replace(/-+$/, "") || "articulo";
}

export function estimateReadingMinutes(markdown: string) {
  const words = markdown.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 220));
}

export const coverMaxBytes = 5 * 1024 * 1024;
export const coverPrefix = "/api/blog/covers/";
export const coverKeyPattern = /^[a-f0-9-]{36}-[a-zA-Z0-9._-]+\.webp$/;
