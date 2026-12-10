"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { MemberCard } from "@/components/members/member-card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { validLinkedIn, type MemberProfile } from "@/lib/member-profile";
import { phonePrefixes, splitPhone } from "@/lib/phone-fields";
import { legalContact } from "@/lib/legal";
import { saveNewsletterPreference, saveProfile } from "./actions";

const shortFields = [
  { key: "full_name", label: "Nombre", max: 100, required: true },
  { key: "headline", label: "A qué me dedico", max: 160 },
  { key: "sector", label: "Sector", max: 100 },
  { key: "city", label: "Ciudad", max: 100 },
] as const;

const longFields = [
  { key: "can_help_with", label: "En qué puedo echar un cable" },
  { key: "looking_for", label: "Qué busco ahora" },
] as const;

export function ProfileEditor({ userId, initialProfile }: { userId: string; initialProfile: MemberProfile }) {
  const [profile, setProfile] = useState(initialProfile);
  const [phone, setPhone] = useState(() => splitPhone(initialProfile.whatsapp_phone));
  const whatsappPhone = phone.number ? phone.prefix + phone.number : "";
  const [avatarPreview, setAvatarPreview] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingNewsletter, setSavingNewsletter] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  function setField<K extends keyof MemberProfile>(key: K, value: MemberProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(undefined);
    try {
      const result = await saveProfile({ ...profile, whatsapp_phone: whatsappPhone });
      setFeedback(result);
      if (result.success) setProfile((current) => ({ ...current, ...result.profile }));
    } catch {
      setFeedback({ success: false, message: "No pudimos guardar tu perfil. Inténtalo de nuevo." });
    } finally {
      setSaving(false);
    }
  }

  async function changeNewsletter(enabled: boolean) {
    setSavingNewsletter(true);
    setFeedback(undefined);
    try {
      if (!(await saveNewsletterPreference(enabled))) throw new Error();
      setField("newsletter_opt_in", enabled);
      setFeedback({ success: true, message: enabled ? "Suscripción activada." : "Suscripción cancelada." });
    } catch {
      setFeedback({ success: false, message: "No pudimos guardar tu preferencia. Inténtalo de nuevo." });
    } finally {
      setSavingNewsletter(false);
    }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFeedback({ success: false, message: "La foto debe pesar como máximo 3 MB." });
      return;
    }

    setAvatarPreview(URL.createObjectURL(file));
    setUploading(true);
    setFeedback(undefined);
    try {
      const response = await fetch("/api/upload/avatar", { method: "POST", body: file });
      const result = await response.json();
      if (response.ok) setField("avatar_url", result.avatar_url);
      setFeedback({ success: response.ok, message: result.message });
    } catch {
      setFeedback({ success: false, message: "No pudimos guardar la foto. Puedes volver a intentarlo." });
    } finally {
      setAvatarPreview(undefined);
      setUploading(false);
    }
  }

  return (
    <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <form className="glass p-5 sm:p-7" onSubmit={submit}>
        <fieldset disabled={saving || uploading || savingNewsletter} className="grid min-w-0 gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
            <Button type="button" variant="outline" className="gap-2" onClick={() => fileInput.current?.click()}>
              <Camera size={17} aria-hidden /> {uploading ? "Subiendo foto…" : "Cambiar foto"}
            </Button>
            <span className="text-sm text-muted-foreground">JPG, PNG o WebP · Máx. 3 MB</span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {shortFields.map(({ key, label, max, ...options }) => (
              <label key={key} className="grid gap-2 text-sm font-medium">{label}
                <input className="field" value={profile[key]} maxLength={max} required={"required" in options}
                  minLength={key === "full_name" ? 2 : undefined} onChange={(event) => setField(key, event.target.value)} />
              </label>
            ))}
          </div>
          {longFields.map(({ key, label }) => (
            <label key={key} className="grid gap-2 text-sm font-medium">{label}
              <textarea className="field resize-y" rows={3} maxLength={1000} value={profile[key]}
                onChange={(event) => setField(key, event.target.value)} />
            </label>
          ))}
          <label className="grid gap-2 text-sm font-medium">LinkedIn
            <input className="field" type="text" inputMode="url" maxLength={300} placeholder="https://www.linkedin.com/in/tu-perfil"
              value={profile.linkedin_url} onChange={(event) => setField("linkedin_url", event.target.value)}
              onBlur={() => setField("linkedin_url", validLinkedIn(profile.linkedin_url) ?? profile.linkedin_url)} />
          </label>
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-end gap-3">
            <label className="grid min-w-0 gap-2 text-sm font-medium">Prefijo internacional
              <select className="field" value={phone.prefix} onChange={(event) => setPhone({ ...phone, prefix: event.target.value })}>
                {!phonePrefixes.some(([prefix]) => prefix === phone.prefix) && <option value={phone.prefix}>{phone.prefix}</option>}
                {phonePrefixes.map(([prefix, country]) => <option key={prefix} value={prefix}>{prefix} · {country}</option>)}
              </select>
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-medium">Teléfono de WhatsApp
              <input className="field" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14}
                placeholder="600000000" value={phone.number}
                onChange={(event) => setPhone({ ...phone, number: event.target.value.replace(/\D/g, "") })} />
            </label>
          </div>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span><span className="block font-medium">Mostrar WhatsApp</span>
              <span className="mt-1 block text-muted-foreground">Los miembros podrán escribirte directamente.</span></span>
            <Switch checked={profile.show_whatsapp} onChange={(event) => setField("show_whatsapp", event.target.checked)} />
          </label>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span className="font-medium">Recibir la newsletter</span>
            <Switch checked={profile.newsletter_opt_in} onChange={(event) => void changeNewsletter(event.target.checked)} />
          </label>
          <p className="text-sm text-muted-foreground">
            Puedes cancelar la newsletter con el interruptor. Para ocultar tu WhatsApp, desactiva «Mostrar WhatsApp» y guarda el perfil.
            También puedes retirar tu consentimiento o pedir la baja de la comunidad escribiendo a{" "}
            <a className="text-primary underline underline-offset-4" href={`mailto:${legalContact}`}>{legalContact}</a>.
          </p>
          <Button type="submit" className="justify-self-start">{saving ? "Guardando…" : "Guardar perfil"}</Button>
        </fieldset>
        {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-4 text-sm ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
      </form>
      <div className="order-first xl:sticky xl:top-8 xl:order-none">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Vista previa de tu tarjeta</h2>
        <MemberCard avatarPreview={avatarPreview} member={{
          id: userId,
          full_name: profile.full_name,
          headline: profile.headline,
          sector: profile.sector,
          city: profile.city,
          can_help_with: profile.can_help_with,
          linkedin_url: profile.linkedin_url,
          whatsapp_phone: profile.show_whatsapp ? whatsappPhone : null,
          avatar_url: profile.avatar_url,
        }} />
      </div>
    </div>
  );
}
