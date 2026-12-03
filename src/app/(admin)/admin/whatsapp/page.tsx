import Link from "next/link";

export default function AdminSection() {
  return (
    <section>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">WhatsApp</h1>
      <p className="mt-3 text-muted-foreground">Los grupos de WhatsApp se gestionan fuera del CRM.</p>
      <Link href="/admin/solicitudes" className="mt-5 inline-block text-primary hover:underline">Ver solicitudes</Link>
    </section>
  );
}
