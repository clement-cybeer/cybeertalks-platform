import type { Metadata } from "next";
import Link from "next/link";
import { LegalContact, LegalDocument, LegalIdentity } from "@/components/legal/legal-document";

export const metadata: Metadata = { title: "Política de privacidad · Cybeertalks" };

export default function PrivacyPage() {
  return <LegalDocument title="Política de privacidad" sections={[
    { id: "responsable", title: "Responsable del tratamiento", content: <>
      <p>Cybeertalks es el nombre de la comunidad. El titular identificado a continuación es responsable del tratamiento de los datos conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).</p>
      <LegalIdentity />
    </> },
    { id: "datos", title: "Qué datos usamos y para qué", content: <>
      <h3 className="font-semibold text-white">Solicitudes de acceso</h3>
      <p>En el <Link href="/#solicitud" className="text-primary underline">formulario de solicitud</Link> pedimos tu nombre, correo electrónico, ocupación y motivación. Usamos estos datos para valorar tu entrada, confirmar que hemos recibido la solicitud y contactar contigo sobre ella. La base legal es tu consentimiento, que registramos con la fecha de aceptación.</p>
      <h3 className="font-semibold text-white">Cuenta y directorio privado</h3>
      <p>Usamos tu nombre, correo y datos de acceso para gestionar tu cuenta y tu relación como miembro. Registramos el último acceso para gestionar la actividad y la continuidad de las cuentas. La base legal de estos tratamientos es la ejecución de la relación como miembro.</p>
      <p>Por consentimiento, puedes añadir una foto, titular profesional, ciudad, sector, información sobre lo que ofreces o buscas, LinkedIn y teléfono de WhatsApp. Solo los miembros con acceso ven la tarjeta del directorio. La tarjeta muestra el nombre y los campos que correspondan a tu perfil, incluido LinkedIn si lo añades. El correo y el campo «Qué busco ahora» quedan fuera de la tarjeta. El teléfono solo se comparte si activas «Mostrar WhatsApp» y guardas el perfil. Puedes ocultarlo o borrar los campos editables desde <Link href="/app/perfil" className="text-primary underline">Mi perfil</Link>.</p>
      <h3 className="font-semibold text-white">Comunicaciones y newsletter</h3>
      <p>Enviamos los mensajes necesarios para tramitar tu solicitud, gestionar tu cuenta y mantener el acceso. Solo enviamos novedades de la comunidad si activas «Recibir la newsletter». Puedes retirar ese consentimiento con un clic desactivando el interruptor en <Link href="/app/perfil" className="text-primary underline">Mi perfil</Link>.</p>
    </> },
    { id: "proveedores", title: "Proveedores y destinatarios", content: <>
      <p>Los proveedores que prestan servicios por cuenta de Cybeertalks reciben los datos necesarios para su función. El equipo autorizado tramita solicitudes y gestiona el acceso.</p>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong className="text-white">Supabase:</strong> autenticación y base de datos del proyecto, alojada en una región de la UE.</li>
        <li><strong className="text-white">Vercel:</strong> alojamiento y entrega de la plataforma web.</li>
        <li><strong className="text-white">Cloudflare R2:</strong> almacenamiento de avatares, portadas y archivos de la comunidad.</li>
        <li><strong className="text-white">Resend:</strong> envío de correos transaccionales y de la newsletter a quienes se han suscrito.</li>
        <li><strong className="text-white">Google:</strong> proveedor externo del inicio de sesión opcional mediante OAuth. Si lo eliges, recibimos tu correo y los datos de perfil que Google facilita. El nombre y la foto pueden completar los campos vacíos de tu perfil. Google aplica su propia política a la actividad en sus servicios.</li>
      </ul>
      <p>El alojamiento de la base de datos en la UE no determina la ubicación de todos los tratamientos. Cuando proceda una transferencia fuera del Espacio Económico Europeo, deberá ampararse en una decisión de adecuación o en otra garantía admitida por el RGPD. Puedes pedir información sobre las garantías aplicables escribiendo a <LegalContact />.</p>
    </> },
    { id: "conservacion", title: "Conservación y baja", content: <>
      <p>Conservamos las solicitudes mientras se tramitan. Las solicitudes rechazadas se eliminan en un máximo de seis meses desde el rechazo. Si retiras el consentimiento antes, dejaremos de tramitar la solicitud.</p>
      <p>Conservamos tu cuenta y perfil mientras formes parte de la comunidad. Al causar baja o darse de baja una cuenta por inactividad prolongada, se eliminan los datos que ya no resulten necesarios. Cuando exista una obligación legal o sea necesario atender posibles responsabilidades, se conservarán únicamente los datos necesarios durante el plazo aplicable, con el bloqueo que corresponda.</p>
    </> },
    { id: "derechos", title: "Tus derechos", content: <>
      <p>Puedes solicitar acceso, rectificación, supresión, oposición, limitación del tratamiento o portabilidad de tus datos. También puedes retirar tu consentimiento en cualquier momento, sin afectar a los tratamientos anteriores a su retirada, o pedir la baja de la comunidad.</p>
      <p>Escribe a <LegalContact /> e indica qué derecho quieres ejercer. Si consideras que el tratamiento incumple la normativa, puedes presentar una reclamación ante la <a className="text-primary underline" href="https://www.aepd.es/">Agencia Española de Protección de Datos</a>.</p>
    </> },
    { id: "cookies", title: "Cookies y servicios externos", content: <>
      <p>Cybeertalks solo usa cookies técnicas imprescindibles para iniciar sesión, mantenerla y proteger el acceso. La plataforma no instala cookies publicitarias ni integra rastreadores de terceros. Las cookies técnicas necesarias están exentas de consentimiento previo, por lo que no mostramos un banner de consentimiento para esas cookies.</p>
      <p>Al elegir Google para iniciar sesión o abrir enlaces a YouTube, WhatsApp o LinkedIn, esos servicios pueden usar sus propias cookies. Algunas miniaturas de YouTube y fotos de Google se cargan desde sus servidores, que reciben datos técnicos de la conexión, como la dirección IP.</p>
    </> },
  ]} />;
}
