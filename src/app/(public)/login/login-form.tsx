"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

function magicLinkError(error: unknown) {
  const details = typeof error === "object" && error !== null ? error : {};
  const code = "code" in details ? details.code : undefined;
  const status = "status" in details ? details.status : undefined;
  if (status === 429 || code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Demasiados intentos en pocos minutos. Prueba con Google o espera un momento.";
  }
  if (code === "email_address_invalid" || code === "validation_failed") {
    return "Revisa que la dirección de correo esté bien escrita.";
  }
  if (!navigator.onLine || error instanceof TypeError) {
    return "No pudimos conectar. Comprueba tu conexión e inténtalo de nuevo.";
  }
  return "No pudimos enviar el enlace. Inténtalo de nuevo o continúa con Google.";
}

export function LoginForm() {
  const configured = Boolean(getSupabaseConfig());
  const [pending, setPending] = useState<"google" | "email">();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  const googleAttempt = useRef(0);
  const redirectTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    function resetGoogle() {
      googleAttempt.current += 1;
      window.clearTimeout(redirectTimeout.current);
      setPending((current) => current === "google" ? undefined : current);
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") resetGoogle();
    }

    window.addEventListener("pageshow", resetGoogle);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      googleAttempt.current += 1;
      window.clearTimeout(redirectTimeout.current);
      window.removeEventListener("pageshow", resetGoogle);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  function redirectTo() {
    return new URL("/auth/callback", window.location.origin).href;
  }

  async function signInWithGoogle() {
    if (!configured || pending) return;

    const attempt = ++googleAttempt.current;
    setPending("google");
    setFeedback(undefined);
    try {
      const { data, error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectTo(), skipBrowserRedirect: true },
      });
      if (attempt !== googleAttempt.current) return;
      if (error) throw error;
      if (!data.url) throw new Error("Google no devolvió una URL de acceso.");

      window.location.assign(data.url);
      redirectTimeout.current = window.setTimeout(() => {
        if (attempt !== googleAttempt.current || document.visibilityState !== "visible") return;
        setPending(undefined);
        setFeedback({ success: false, message: "No se abrió Google. Vuelve a intentarlo o pide un Magic Link." });
      }, 8000);
    } catch (error) {
      if (attempt !== googleAttempt.current) return;
      const detail = error instanceof Error ? error.message : undefined;
      setFeedback({ success: false, message: detail
        ? `No pudimos iniciar sesión con Google. ${detail}`
        : "No pudimos iniciar sesión con Google. Vuelve a intentarlo." });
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
    } catch (error) {
      console.warn("No se pudo enviar el Magic Link", error);
      setFeedback({ success: false, message: magicLinkError(error) });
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
