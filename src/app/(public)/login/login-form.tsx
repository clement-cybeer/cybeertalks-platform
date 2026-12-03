"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function LoginForm() {
  const configured = Boolean(getSupabaseConfig());
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending) return;

    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setPending(true);
    setFeedback(undefined);
    try {
      const { error } = await createClient().auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL("/auth/callback", window.location.origin).href },
      });
      if (error) throw error;

      setFeedback({ success: true, message: "Revisa tu correo y abre el enlace en este navegador." });
    } catch {
      setFeedback({ success: false, message: "No se pudo enviar el enlace. Inténtalo de nuevo." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-md space-y-4">
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium">Correo electrónico</label>
        <Input id="email" name="email" type="email" autoComplete="email" required disabled={pending} />
      </div>
      <Button type="submit" disabled={!configured || pending}>
        {pending ? "Enviando…" : "Enviar enlace de acceso"}
      </Button>
      {!configured && <p className="text-sm text-muted-foreground">El acceso estará disponible cuando se configure Supabase.</p>}
      {feedback && (
        <p role={feedback.success ? "status" : "alert"} className={feedback.success ? "text-primary" : "text-rose-300"}>
          {feedback.message}
        </p>
      )}
    </form>
  );
}
