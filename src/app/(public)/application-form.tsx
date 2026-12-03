"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ApplicationForm() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setFeedback(undefined);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          occupation: values.get("occupation"),
          motivation: values.get("motivation"),
          website: values.get("website"),
          consent: values.get("consent") === "on",
        }),
      });
      const { message } = await response.json();
      setFeedback({ success: response.ok, message });
      if (response.ok) form.reset();
    } catch {
      setFeedback({ success: false, message: "No pudimos enviar tu solicitud. Inténtalo de nuevo." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="glass p-5 sm:p-8" onSubmit={submit} method="post">
      <fieldset disabled={pending} className="grid min-w-0 gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">Nombre
            <input className="field" placeholder="Tu nombre" name="name" autoComplete="name" required minLength={2} maxLength={120} />
          </label>
          <label className="grid gap-2 text-sm font-medium">Email
            <input className="field" placeholder="tu@email.com" type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
        </div>
        <label className="grid gap-2 text-sm font-medium">¿A qué te dedicas?
          <input className="field" placeholder="Cuéntanos en qué trabajas" name="occupation" required minLength={2} maxLength={200} />
        </label>
        <label className="grid gap-2 text-sm font-medium">¿Por qué quieres entrar?
          <textarea className="field resize-y" placeholder="¿Qué te trae por el bar?" name="motivation" rows={4} required minLength={5} maxLength={3000} />
        </label>
        <div hidden aria-hidden="true">
          <label>Deja este campo vacío<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <input className="mt-0.5 size-4 shrink-0 accent-primary" id="consent" name="consent" type="checkbox" required />
          <span>
            <label htmlFor="consent">Acepto el tratamiento de mis datos para gestionar mi solicitud según la </label>
            <Link href="/privacidad" className="font-medium text-primary underline" target="_blank" rel="noopener">política de privacidad</Link>.
          </span>
        </div>
        <Button type="submit" className="w-full">{pending ? "Enviando…" : "Enviar solicitud"}</Button>
      </fieldset>
      {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
    </form>
  );
}
