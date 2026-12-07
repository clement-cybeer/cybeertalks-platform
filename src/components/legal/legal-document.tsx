import type { ReactNode } from "react";
import { legalContact } from "@/lib/legal";

export function LegalContact() {
  return <a className="text-primary underline underline-offset-4" href={`mailto:${legalContact}`}>{legalContact}</a>;
}

export function LegalIdentity() {
  const fields = [
    ["Titular / Razón social", process.env.LEGAL_OWNER_NAME],
    ["NIF / CIF", process.env.LEGAL_OWNER_TAX_ID],
    ["Domicilio", process.env.LEGAL_OWNER_ADDRESS],
  ];
  const registry = process.env.LEGAL_OWNER_REGISTRY?.trim();

  return (
    <dl className="glass grid gap-3 p-5 sm:grid-cols-[auto_1fr] sm:gap-x-6">
      {fields.map(([label, value]) => (
        <div key={label} className="sm:contents">
          <dt className="font-semibold text-white">{label}</dt>
          <dd className="[overflow-wrap:anywhere]">{value?.trim() || "Pendiente de completar"}</dd>
        </div>
      ))}
      {registry && <><dt className="font-semibold text-white">Datos registrales</dt><dd>{registry}</dd></>}
      <dt className="font-semibold text-white">Contacto</dt><dd><LegalContact /></dd>
    </dl>
  );
}

export function LegalDocument({ title, sections }: {
  title: string;
  sections: { id: string; title: string; content: ReactNode }[];
}) {
  return (
    <div className="shell max-w-6xl py-12 sm:py-16">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Índice" className="glass p-4 lg:sticky lg:top-24">
          <ul className="space-y-2 text-sm text-muted-foreground">
            {sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="block rounded px-2 py-1 hover:text-primary">{section.title}</a></li>)}
          </ul>
        </nav>
        <article className="min-w-0 space-y-9 leading-relaxed text-muted-foreground">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="space-y-3">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-white">{section.title}</h2>
              {section.content}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
