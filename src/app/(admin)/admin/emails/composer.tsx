"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { audienceLabels, audiences, renderNewsletterMarkdown, type Audience } from "@/lib/newsletters";

type Mode = "test" | "campaign";

export function Composer({ adminEmail }: { adminEmail: string | null }) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("all_opt_in");
  const [sending, setSending] = useState<Mode>();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();
  const requests = useRef<Partial<Record<Mode, { signature: string; id: string }>>>({});
  const markup = useMemo(() => renderNewsletterMarkdown(body), [body]);
  const form = useRef<HTMLFormElement>(null);

  async function send(mode: Mode) {
    if (sending || !form.current?.reportValidity()) return;
    if (mode === "campaign" && !window.confirm(`¿Enviar esta campaña a ${audienceLabels[audience].toLowerCase()}?`)) return;

    const signature = JSON.stringify([subject, body, audience]);
    const previous = requests.current[mode];
    const requestId = previous?.signature === signature ? previous.id : crypto.randomUUID();
    requests.current[mode] = { signature, id: requestId };
    setSending(mode);
    setFeedback(undefined);
    try {
      const response = await fetch("/api/admin/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, mode, subject, audience, body_markdown: body }),
      });
      const { message } = await response.json();
      setFeedback({ success: response.ok, message });
      if (response.ok || response.status === 429 || response.status === 502) delete requests.current[mode];
      if (mode === "campaign") router.refresh();
    } catch {
      setFeedback({ success: false, message: "Se interrumpió la conexión. Un reintento con el mismo contenido recuperará el estado del envío." });
    } finally {
      setSending(undefined);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send("campaign");
  }

  return (
    <div className="mt-8 grid items-start gap-5 xl:grid-cols-2">
      <form ref={form} onSubmit={submit} className="glass p-5 sm:p-6">
        <fieldset disabled={Boolean(sending)} className="grid min-w-0 gap-4 text-sm">
          <label className="grid gap-1.5">Asunto
            <input className="field" required minLength={2} maxLength={150} value={subject} onChange={(event) => setSubject(event.target.value)} />
          </label>
          <label className="grid gap-1.5">Audiencia
            <select className="field" value={audience} onChange={(event) => setAudience(event.target.value as Audience)}>
              {audiences.map((value) => <option key={value} value={value}>{audienceLabels[value]}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5">Mensaje en Markdown
            <textarea className="field resize-y font-mono" required minLength={2} maxLength={12000} rows={10} value={body}
              onChange={(event) => setBody(event.target.value)} placeholder="Escribe el mensaje para la comunidad…" />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={!adminEmail} onClick={() => void send("test")}>{sending === "test" ? "Enviando prueba…" : "Enviarme prueba"}</Button>
            <Button type="submit">{sending === "campaign" ? "Enviando campaña…" : "Enviar campaña"}</Button>
          </div>
          {adminEmail && <p className="text-muted-foreground">La prueba se enviará solo a {adminEmail}.</p>}
        </fieldset>
        {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
      </form>
      <section className="glass overflow-hidden">
        <h2 className="border-b border-white/10 px-5 py-4 text-sm font-semibold text-muted-foreground">Vista previa</h2>
        <div className="p-5 sm:p-7">
          <p className="text-sm font-bold text-primary">Cybeertalks</p>
          <h3 className="mt-3 font-heading text-2xl font-extrabold [overflow-wrap:anywhere]">{subject || "Asunto de la campaña"}</h3>
          <div className="mt-4 space-y-3 text-sm leading-relaxed [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_h1]:text-2xl [&_h2]:text-xl [&_h3]:text-lg [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-5"
            dangerouslySetInnerHTML={{ __html: markup }} />
          <p className="mt-6 border-t border-white/10 pt-4 text-sm text-muted-foreground">Puedes darte de baja en <span className="text-primary">Mi Perfil</span>, desactivando «Recibir la newsletter».</p>
        </div>
      </section>
    </div>
  );
}
