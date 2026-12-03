"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { categoryLabels, maxResourceBytes, resourceCategories, type Resource } from "@/lib/resources";

export function ResourceEditor({ resource }: { resource?: Resource }) {
  const router = useRouter();
  const [type, setType] = useState(resource?.type ?? "file");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  async function send(path: string, init: RequestInit) {
    setPending(true);
    setFeedback(undefined);
    try {
      const response = await fetch(path, init);
      const { message } = await response.json();
      setFeedback({ success: response.ok, message });
      if (response.ok) router.refresh();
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
    const body = new FormData(form);
    const file = body.get("file");
    if (file instanceof File && file.size > maxResourceBytes) {
      setFeedback({ success: false, message: "El archivo supera el límite de 10 MB." });
      return;
    }
    const success = await send("/api/admin/resources", { method: "POST", body });
    if (success && !resource) {
      form.reset();
      setType("file");
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 text-sm">
        {resource && <input type="hidden" name="id" value={resource.id} />}
        <label className="grid gap-1.5">Título
          <input className="field" name="title" required minLength={2} maxLength={150} defaultValue={resource?.title} />
        </label>
        <label className="grid gap-1.5">Descripción
          <textarea className="field" name="description" rows={3} required minLength={2} maxLength={1200} defaultValue={resource?.description} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5">Categoría
            <select className="field" name="category" defaultValue={resource?.category ?? "plantilla"}>
              {resourceCategories.map((value) => <option key={value} value={value}>{categoryLabels[value]}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5">Tipo
            <select className="field" name="type" value={type} onChange={(event) => setType(event.target.value as Resource["type"])}>
              <option value="file">Archivo</option><option value="video">Vídeo de YouTube</option><option value="link">Enlace</option>
            </select>
          </label>
        </div>
        {type === "file" ? (
          <label className="grid gap-1.5">{resource?.file_key ? "Sustituir archivo (opcional)" : "Archivo"} · Máx. 10 MB
            <input className="field file:mr-3 file:cursor-pointer file:text-primary" name="file" type="file" required={!resource?.file_key} />
          </label>
        ) : (
          <label className="grid gap-1.5">{type === "video" ? "Enlace de YouTube" : "Enlace HTTPS"}
            <input className="field" name="external_url" type="url" required maxLength={2000}
              defaultValue={resource?.external_url ?? ""} placeholder="https://…" />
          </label>
        )}
        <label className="flex items-center justify-between gap-3"><span>Publicado en El Cajón</span><Switch name="is_published" defaultChecked={resource?.is_published ?? false} /></label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{pending ? "Procesando…" : resource ? "Guardar cambios" : "Crear recurso"}</Button>
          {resource && <Button type="button" variant="outline" className="text-rose-300" onClick={() => {
            if (window.confirm("¿Eliminar este recurso de El Cajón?")) {
              void send(`/api/admin/resources?id=${resource.id}`, { method: "DELETE" });
            }
          }}>Eliminar recurso</Button>}
        </div>
      </fieldset>
      {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
    </form>
  );
}
