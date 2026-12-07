import type { Metadata } from "next";
import Link from "next/link";
import { LegalContact, LegalDocument, LegalIdentity } from "@/components/legal/legal-document";

export const metadata: Metadata = { title: "Aviso legal y normas · Cybeertalks" };

export default function LegalNoticePage() {
  return <LegalDocument title="Aviso legal y normas de la comunidad" sections={[
    { id: "titularidad", title: "Titularidad y contacto", content: <>
      <p>Cybeertalks es una comunidad privada. Estos son los datos del titular del sitio a efectos de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE).</p>
      <LegalIdentity />
    </> },
    { id: "acceso", title: "Acceso al espacio privado", content: <>
      <p>El acceso es por invitación. La cuenta y la invitación son personales e intransferibles. Mantén en privado tus enlaces y credenciales de acceso, y avísanos en <LegalContact /> si detectas un uso no autorizado.</p>
    </> },
    { id: "convivencia", title: "Convivencia y directorio", content: <>
      <p>Trata a los demás con respeto. No se permite el acoso, la suplantación ni la difusión de información privada de otros miembros sin su permiso. El equipo de administración puede suspender o retirar el acceso a cuentas que incumplan estas normas o pongan en riesgo a la comunidad.</p>
      <p>Los datos del directorio se comparten para facilitar el contacto entre miembros. Queda prohibido extraerlos de forma automatizada mediante scraping, recopilar o redistribuir contactos, o utilizar los datos de LinkedIn o WhatsApp para campañas comerciales, spam o prospección no solicitada.</p>
    </> },
    { id: "propiedad-intelectual", title: "Propiedad intelectual", content: <>
      <p>Los contenidos del sitio, el podcast y los recursos de El Cajón pertenecen a sus respectivos titulares. Puedes consultarlos y usarlos dentro del alcance de la licencia o permiso indicado en cada recurso. La reproducción, redistribución, modificación o explotación comercial fuera de ese alcance requiere autorización, salvo los usos permitidos por ley.</p>
      <p>Que un recurso esté disponible en el área privada no autoriza a compartirlo fuera de la comunidad. Si tienes dudas sobre un uso concreto, escribe a <LegalContact />.</p>
    </> },
    { id: "privacidad", title: "Privacidad", content: <p>Consulta la <Link href="/privacidad" className="text-primary underline">Política de privacidad</Link> para saber cómo tratamos tus datos y cómo ejercer tus derechos.</p> },
  ]} />;
}
