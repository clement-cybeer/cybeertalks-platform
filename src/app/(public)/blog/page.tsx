import { EmptyState } from "@/components/ui/empty-state";
import type { Metadata } from "next";
import Link from "next/link";
import { PostCover } from "@/components/blog/post-cover";
import { PostMeta } from "@/components/blog/post-meta";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Blog · Cybeertalks" };
const pageSize = 12;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const { pagina } = await searchParams;
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.max(1, Number(pagina)) : 1;
  const supabase = await createClient();
  const result = await supabase?.from("posts").select("id, slug, title, excerpt, cover_url, published_at, content_markdown, content_format", { count: "exact" })
    .eq("is_published", true).order("published_at", { ascending: false }).order("id")
    .range((page - 1) * pageSize, page * pageSize - 1);
  const articles = result?.data ?? [];

  return (
    <section className="shell min-h-[50vh] py-14 sm:py-18">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Blog</h1>
      <p className="mt-3 text-muted-foreground">Historias, ideas y conversaciones del bar virtual.</p>
      {result?.error ? <p role="alert" className="glass mt-8 p-6 text-rose-300">No pudimos cargar los artículos. Inténtalo más tarde.</p>
        : articles.length === 0 ? <EmptyState className="mt-8">{page === 1 ? "Aún no hay artículos publicados." : "No hay artículos en esta página."}</EmptyState>
          : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {articles.map((article) => (
              <article key={article.id} className="glass overflow-hidden transition-colors hover:border-primary/35">
                <Link href={`/blog/${article.slug}`} className="group block h-full">
                  <PostCover src={article.cover_url} />
                  <div className="space-y-3 p-5 sm:p-6">
                    <PostMeta publishedAt={article.published_at} content={article.content_markdown} format={article.content_format} />
                    <h2 className="font-heading text-xl font-bold [overflow-wrap:anywhere] group-hover:text-primary">{article.title}</h2>
                    <p className="leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{article.excerpt}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      {(page > 1 || page * pageSize < (result?.count ?? 0)) && (
        <nav aria-label="Páginas del blog" className="mt-6 flex items-center gap-4 text-sm">
          {page > 1 && <Link className="text-primary" href={page === 2 ? "/blog" : `?pagina=${page - 1}`}>Anterior</Link>}
          <span>Página {page}</span>
          {page * pageSize < (result?.count ?? 0) && <Link className="text-primary" href={`?pagina=${page + 1}`}>Siguiente</Link>}
        </nav>
      )}
    </section>
  );
}
