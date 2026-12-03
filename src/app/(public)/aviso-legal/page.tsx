import Link from "next/link";

export default function LegalNoticePage() {
  const owner = process.env.LEGAL_OWNER_NAME || "El equipo de Cybeertalks";
  const email = process.env.LEGAL_CONTACT_EMAIL;

  return (
    <article className="shell max-w-3xl space-y-6 py-16 leading-relaxed text-muted-foreground">
      <h1 className="font-heading text-4xl font-extrabold text-white">Aviso legal</h1>
      <section>
        <h2 className="font-heading text-xl font-bold text-white">Titularidad y contacto</h2>
        <p className="mt-2">{owner} gestiona este sitio para dar a conocer la comunidad y tramitar las solicitudes de acceso.</p>
        {email && <p className="mt-2">Contacto por correo en <a className="text-primary underline" href={`mailto:${email}`}>{email}</a>.</p>}
      </section>
      <section>
        <h2 className="font-heading text-xl font-bold text-white">Uso del sitio</h2>
        <p className="mt-2">El formulario está destinado a quienes quieren solicitar una entrada al bar. El equipo valora cada solicitud antes de enviar una invitación.</p>
        <p className="mt-2">Consulta cómo tratamos tus datos en la <Link href="/privacidad" className="text-primary underline">política de privacidad</Link>.</p>
      </section>
    </article>
  );
}
