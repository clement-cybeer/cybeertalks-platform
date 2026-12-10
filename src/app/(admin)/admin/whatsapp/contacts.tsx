"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { exportContacts, type WhatsAppContact } from "@/lib/whatsapp-contacts";

export function Contacts({ contacts, failed }: { contacts: WhatsAppContact[]; failed: boolean }) {
  const [feedback, setFeedback] = useState("");
  const phones = [...new Set(contacts.map(({ phone }) => phone))].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(phones);
      setFeedback("Teléfonos copiados.");
    } catch {
      setFeedback("No se pudo acceder al portapapeles. Puedes usar el archivo de contactos.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([exportContacts(contacts)], { type: "text/vcard;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cybeertalks-contactos.vcf";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="glass mt-8 space-y-4 p-5 sm:p-6">
      <h2 className="font-heading text-xl font-bold">Miembros con WhatsApp disponible</h2>
      <p className="text-sm text-muted-foreground">Importa los contactos en WhatsApp, crea el grupo y pega arriba su enlace de invitación.</p>
      {failed ? <p role="alert" className="text-rose-300">No pudimos cargar los contactos.</p>
        : contacts.length === 0 ? <EmptyState>No hay miembros que compartan su número.</EmptyState>
          : (
          <>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => void copy()}>Copiar teléfonos</Button>
              <Button type="button" onClick={download}>Exportar contactos (.vcf)</Button>
            </div>
            {feedback && <p role="status" className="text-sm text-muted-foreground">{feedback}</p>}
            <ul className="divide-y divide-white/10">
              {contacts.map(({ id, name, phone }) => (
                <li key={id} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span>{name}</span><span className="text-muted-foreground">{phone}</span></li>
              ))}
            </ul>
          </>
        )}
    </section>
  );
}
