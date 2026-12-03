export default function PrivacyPage() {
  const owner = process.env.LEGAL_OWNER_NAME || "El equipo de Cybeertalks";
  const email = process.env.LEGAL_CONTACT_EMAIL;

  return (
    <article className="shell max-w-3xl space-y-6 py-16 leading-relaxed text-muted-foreground">
      <h1 className="font-heading text-4xl font-extrabold text-white">Política de privacidad</h1>
      <section>
        <h2 className="font-heading text-xl font-bold text-white">Quién gestiona tus datos</h2>
        <p className="mt-2">{owner} gestiona los datos que envías para solicitar el acceso a la comunidad.</p>
      </section>
      <section>
        <h2 className="font-heading text-xl font-bold text-white">Qué datos recogemos y para qué</h2>
        <p className="mt-2">Usamos tu nombre, correo electrónico, ocupación y motivación para valorar tu solicitud, ponernos en contacto contigo y, si procede, invitarte al periodo de prueba. Registramos el momento en que aceptas este tratamiento mediante la casilla del formulario.</p>
        <p className="mt-2">Supabase almacena la solicitud y gestiona las cuentas. Resend tramita la confirmación y el aviso al equipo que revisa las solicitudes.</p>
      </section>
      <section>
        <h2 className="font-heading text-xl font-bold text-white">Conservación y derechos</h2>
        <p className="mt-2">Conservamos la información durante la tramitación de la solicitud y el tiempo necesario para gestionar su resultado. Puedes solicitar acceso, rectificación, supresión, limitación o portabilidad de tus datos, o retirar tu consentimiento.</p>
        {email && <p className="mt-2">Para ejercer tus derechos, escribe a <a className="text-primary underline" href={`mailto:${email}`}>{email}</a>.</p>}
      </section>
    </article>
  );
}
