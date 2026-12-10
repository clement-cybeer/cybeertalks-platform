"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PostCover } from "@/components/blog/post-cover";
import { PostMarkdown } from "@/components/blog/post-markdown";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { hasPostText, renderPostContent } from "@/lib/markdown";
import { RichEditor } from "./rich-editor";
import { coverMaxBytes, postSlug, type Post } from "@/lib/blog";

export function PostEditor({ post, listUrl }: { post: Post | null; listUrl: string }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(() => renderPostContent(post?.content_markdown ?? "", post?.content_format));
  const [editorVersion, setEditorVersion] = useState(0);
  const [published, setPublished] = useState(post?.is_published ?? false);
  const [coverPreview, setCoverPreview] = useState<string>();
  const [removeCover, setRemoveCover] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  useEffect(() => () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  async function send(path: string, init: RequestInit) {
    setPending(true);
    setFeedback(undefined);
    try {
      const response = await fetch(path, init);
      const { message } = await response.json();
      setFeedback({ success: response.ok, message });
      return response.ok;
    } catch {
      setFeedback({ success: false, message: "No pudimos completar el cambio." });
      return false;
    } finally {
      setPending(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!hasPostText(body) || body.length > 60000) {
      setFeedback({ success: false, message: "Escribe el contenido del artículo sin superar los 60.000 caracteres." });
      return;
    }
    const fields = new FormData(form);
    fields.set("content_markdown", body);
    fields.set("content_format", "html");
    const saved = await send("/api/admin/blog", { method: "POST", body: fields });
    if (!saved) return;
    if (!post) {
      form.reset();
      setTitle("");
      setExcerpt("");
      setBody("");
      setEditorVersion((current) => current + 1);
      setPublished(false);
      setCoverPreview(undefined);
    }
    router.refresh();
  }

  async function remove() {
    if (!post || !window.confirm("¿Eliminar este artículo del blog?")) return;
    const params = new URLSearchParams({ id: post.id, updated_at: post.updated_at });
    if (await send(`/api/admin/blog?${params}`, { method: "DELETE" })) {
      router.replace(listUrl);
      router.refresh();
    }
  }

  const preview = coverPreview ?? (removeCover ? null : post?.cover_url ?? null);

  return (
    <div className="min-w-0 space-y-5">
      <form className="glass p-5 sm:p-6" onSubmit={submit}>
        <h2 className="mb-5 font-heading text-xl font-bold">{post ? "Editar artículo" : "Nuevo artículo"}</h2>
        <fieldset disabled={pending} className="grid min-w-0 gap-4 text-sm">
          {post && <>
            <input type="hidden" name="id" value={post.id} />
            <input type="hidden" name="updated_at" value={post.updated_at} />
          </>}
          <label className="grid gap-1.5">Título
            <input className="field" name="title" required minLength={2} maxLength={150} value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          {(title || post) && <p className="text-muted-foreground [overflow-wrap:anywhere]">/{`blog/${post?.slug ?? postSlug(title)}`}</p>}
          <label className="grid gap-1.5">Extracto
            <textarea className="field" name="excerpt" rows={2} required minLength={2} maxLength={320} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} />
          </label>
          <RichEditor key={editorVersion} initialContent={body} disabled={pending} onChange={setBody} />
          <label className="grid gap-1.5">Portada opcional · JPG, PNG o WebP · Máx. 5 MB
            <input className="field file:mr-3 file:text-primary" name="cover" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file && file.size > coverMaxBytes) {
                event.target.value = "";
                setCoverPreview(undefined);
                setFeedback({ success: false, message: "La portada supera el límite de 5 MB." });
                return;
              }
              setFeedback(undefined);
              setCoverPreview(file ? URL.createObjectURL(file) : undefined);
              if (file) setRemoveCover(false);
            }} />
          </label>
          {post?.cover_url && !coverPreview && (
            <label className="flex items-center gap-2"><input className="accent-primary" type="checkbox" name="remove_cover"
              checked={removeCover} onChange={(event) => setRemoveCover(event.target.checked)} /> Quitar portada</label>
          )}
          <label className="flex items-center justify-between gap-3"><span>{published ? "Publicado" : "Borrador"}</span>
            <Switch aria-label="Publicar artículo" name="is_published" checked={published} onChange={(event) => setPublished(event.target.checked)} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{pending ? "Procesando…" : post ? "Guardar cambios" : "Crear artículo"}</Button>
            {post?.is_published && <Button asChild variant="outline"><Link href={`/blog/${post.slug}`}>Ver artículo</Link></Button>}
            {post && <Button type="button" variant="outline" className="text-rose-300" onClick={() => void remove()}>Eliminar artículo</Button>}
          </div>
        </fieldset>
        {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
      </form>
      <section className="glass min-w-0 overflow-hidden">
        <h2 className="border-b border-white/10 px-5 py-4 text-sm font-semibold text-muted-foreground">Vista previa</h2>
        {preview && <PostCover src={preview} className="max-h-72" />}
        <div className="space-y-4 p-5 sm:p-6">
          {title && <h3 className="font-heading text-2xl font-extrabold [overflow-wrap:anywhere]">{title}</h3>}
          {excerpt && <p className="text-muted-foreground [overflow-wrap:anywhere]">{excerpt}</p>}
          {hasPostText(body) ? <PostMarkdown content={body} format="html" /> : <p className="text-sm text-muted-foreground">Escribe para ver el resultado.</p>}
        </div>
      </section>
    </div>
  );
}
