"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { WhatsAppGroup } from "@/lib/whatsapp-groups";
import { deleteGroup, saveGroup } from "./actions";

export function GroupEditor({ group }: { group?: WhatsAppGroup }) {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();
  const version = group ? { id: group.id, updatedAt: group.updated_at } : null;

  async function run(action: () => Promise<{ success: boolean; message: string }>) {
    setPending(true);
    setFeedback(undefined);
    try {
      const result = await action();
      setFeedback(result);
      return result.success;
    } catch {
      setFeedback({ success: false, message: "La operación se interrumpió. Inténtalo de nuevo." });
      return false;
    } finally {
      setPending(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const success = await run(() => saveGroup({
      name: fields.get("name"),
      tag: fields.get("tag"),
      description: fields.get("description"),
      invite_url: fields.get("invite_url"),
      sort_order: Number(fields.get("sort_order")),
      is_active: fields.get("is_active") === "on",
    }, version));
    if (success && !group) form.reset();
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 text-sm">
        <label className="grid gap-1.5">Nombre
          <input className="field" name="name" required minLength={2} maxLength={100} defaultValue={group?.name} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5">Etiqueta
            <input className="field" name="tag" required maxLength={40} defaultValue={group?.tag} />
          </label>
          <label className="grid gap-1.5">Orden
            <input className="field" name="sort_order" type="number" min={0} max={9999} required defaultValue={group?.sort_order ?? 0} />
          </label>
        </div>
        <label className="grid gap-1.5">Descripción
          <textarea className="field resize-y" name="description" rows={3} required minLength={2} maxLength={800} defaultValue={group?.description} />
        </label>
        <label className="grid gap-1.5">Enlace de invitación
          <input className="field" name="invite_url" type="url" required maxLength={400} placeholder="https://chat.whatsapp.com/…" defaultValue={group?.invite_url} />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Mostrar a los miembros</span><Switch name="is_active" defaultChecked={group?.is_active ?? true} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{group ? "Guardar cambios" : "Crear grupo"}</Button>
          {version && <Button type="button" variant="outline" className="text-rose-300" onClick={() => {
            if (window.confirm("¿Eliminar este grupo del directorio de WhatsApp?")) void run(() => deleteGroup(version));
          }}>Eliminar grupo</Button>}
        </div>
      </fieldset>
      {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
    </form>
  );
}
