import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import type { Post } from "@/lib/blog";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";
import { PostEditor } from "./post-editor";

const postFields = "id, title, slug, excerpt, content_markdown, content_format, cover_url, is_published, published_at, updated_at";
const pageSize = 25;

export default async function BlogAdminPage({ searchParams }: { searchParams: Promise<{ editar?: string; pagina?: string }> }) {
  await requireAdmin();
  const { editar, pagina } = await searchParams;
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.max(1, Number(pagina)) : 1;
  const editId = z.string().uuid().safeParse(editar);
  const listUrl = page > 1 ? `/admin/blog?pagina=${page}` : "/admin/blog";
  let posts: Pick<Post, "id" | "title" | "slug" | "is_published">[] = [];
  let editing: Post | null = null;
  let unavailable = false;
  let total = 0;
  try {
    const db = createAdminClient();
    const [list, selected] = await Promise.all([
      db.from("posts").select("id, title, slug, is_published", { count: "exact" })
        .order("updated_at", { ascending: false }).order("id").range((page - 1) * pageSize, page * pageSize - 1),
      editId.success ? db.from("posts").select(postFields).eq("id", editId.data).maybeSingle() : null,
    ]);
    posts = list.data ?? [];
    total = list.count ?? 0;
    editing = selected?.data ?? null;
    unavailable = Boolean(list.error || selected?.error);
  } catch {
    unavailable = true;
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-extrabold tracking-tight">Blog</h1>
          <p className="mt-3 text-muted-foreground">Redacta y publica artículos para la web de Cybeertalks.</p>
        </div>
        <Button asChild variant="outline"><Link href="/blog">Ver blog público</Link></Button>
      </div>
      {unavailable ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar los artículos.</p> : (
        <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(14rem,1fr)_minmax(0,3fr)]">
          <section className="glass min-w-0 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold">Artículos</h2>
              <Link href={listUrl} className="text-sm font-semibold text-primary hover:underline">Nuevo</Link>
            </div>
            {posts.length ? (
              <ul className="mt-3 grid gap-1">
                {posts.map((post) => (
                  <li key={post.id}>
                    <Link href={`${listUrl}${page > 1 ? "&" : "?"}editar=${post.id}`} aria-current={editing?.id === post.id ? "page" : undefined}
                      className={cn("block rounded-md px-3 py-2 text-sm hover:bg-white/10", editing?.id === post.id && "bg-primary/10 text-primary")}>
                      <span className="block font-semibold [overflow-wrap:anywhere]">{post.title}</span>
                      <span className="text-muted-foreground">{post.is_published ? "Publicado" : "Borrador"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <EmptyState className="mt-4">{page === 1 ? "Aún no hay artículos. Crea el primero en el editor." : "No hay artículos en esta página."}</EmptyState>}
            {(page > 1 || page * pageSize < total) && (
              <nav className="mt-4 flex flex-wrap gap-3 text-sm" aria-label="Páginas de artículos">
                {page > 1 && <Link className="text-primary" href={`?pagina=${page - 1}`}>Anterior</Link>}
                <span>Página {page}</span>
                {page * pageSize < total && <Link className="text-primary" href={`?pagina=${page + 1}`}>Siguiente</Link>}
              </nav>
            )}
          </section>
          {editar && !editing
            ? <p role="status" className="glass p-5 text-muted-foreground">El artículo seleccionado ya no está disponible. <Link href={listUrl} className="text-primary hover:underline">Crear uno nuevo</Link></p>
            : <PostEditor key={editing ? `${editing.id}:${editing.updated_at}` : "new"} post={editing} listUrl={listUrl} />}
        </div>
      )}
    </>
  );
}
