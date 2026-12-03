"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function LoginForm() {
  const configured = Boolean(getSupabaseConfig());
  const [pending, setPending] = useState<"google" | "email">();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  function redirectTo() {
    return new URL("/auth/callback", window.location.origin).href;
  }

  async function signInWithGoogle() {
    if (!configured || pending) return;

    setPending("google");
    setFeedback(undefined);
    try {
      const { error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectTo() },
      });
      if (error) throw error;
    } catch {
      setFeedback({ success: false, message: "No pudimos iniciar sesión con Google. Vuelve a intentarlo." });
      setPending(undefined);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending) return;

    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setPending("email");
    setFeedback(undefined);
    try {
      const { error } = await createClient().auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo() },
      });
      if (error) throw error;

      setFeedback({ success: true, message: "Revisa tu correo y abre el enlace en este navegador." });
    } catch {
      setFeedback({ success: false, message: "No se pudo enviar el enlace. Inténtalo de nuevo." });
    } finally {
      setPending(undefined);
    }
  }

  return (
    <div className="mt-7 space-y-5">
      <Button type="button" className="w-full gap-3" disabled={!configured || Boolean(pending)} onClick={signInWithGoogle}>
        <span aria-hidden className="grid size-5 place-items-center rounded-full bg-white text-xs font-extrabold text-[#4285f4]">G</span>
        {pending === "google" ? "Conectando con Google…" : "Continuar con Google"}
      </Button>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span aria-hidden className="h-px flex-1 bg-white/10" /> o con tu email <span aria-hidden className="h-px flex-1 bg-white/10" />
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium">Correo electrónico</label>
          <Input id="email" name="email" type="email" autoComplete="email" required disabled={Boolean(pending)} />
        </div>
        <Button type="submit" variant="outline" className="w-full" disabled={!configured || Boolean(pending)}>
          {pending === "email" ? "Enviando…" : "Enviar Magic Link"}
        </Button>
      </form>
      {!configured && <p className="text-sm text-muted-foreground">El acceso estará disponible cuando se configure Supabase.</p>}
      {feedback && (
        <p role={feedback.success ? "status" : "alert"} className={feedback.success ? "text-primary" : "text-rose-300"}>
          {feedback.message}
        </p>
      )}
    </div>
  );
}
