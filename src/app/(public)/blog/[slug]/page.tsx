import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PostCover } from "@/components/blog/post-cover";
import { PostMarkdown } from "@/components/blog/post-markdown";
import { PostMeta } from "@/components/blog/post-meta";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

type PageProps = { params: Promise<{ slug: string }> };
const getPost = cache(async (slug: string) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return null;
  const supabase = await createClient();
  const result = await supabase?.from("posts").select("title, excerpt, cover_url, published_at, content_markdown, content_format")
    .eq("slug", slug).eq("is_published", true).maybeSingle();
  if (result?.error) throw new Error("No pudimos cargar el artículo.");
  return result?.data ?? null;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = await getPost((await params).slug);
  return article ? { title: `${article.title} · Cybeertalks`, description: article.excerpt } : { title: "Artículo no encontrado · Cybeertalks" };
}

export default async function ArticlePage({ params }: PageProps) {
  const article = await getPost((await params).slug);
  if (!article) notFound();

  return (
    <article className="shell max-w-4xl py-12 sm:py-16">
      <Link href="/blog" className="text-sm font-semibold text-primary hover:underline">Volver al blog</Link>
      <header className="mt-6 space-y-4">
        <PostMeta publishedAt={article.published_at} content={article.content_markdown} format={article.content_format} />
        <h1 className="font-heading text-4xl font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-5xl">{article.title}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{article.excerpt}</p>
      </header>
      {article.cover_url && <PostCover src={article.cover_url} className="mt-8 rounded-2xl border border-white/10" />}
      <PostMarkdown content={article.content_markdown} format={article.content_format} className="mt-8" />
      <aside className="glass mt-12 flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="font-heading font-bold">¿Te apetece seguir la conversación en el bar?</p>
        <Button asChild variant="outline"><Link href="/#solicitud">Pedir entrada</Link></Button>
      </aside>
    </article>
  );
}
