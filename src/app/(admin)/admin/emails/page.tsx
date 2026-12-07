import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { audienceLabels, type CampaignRecord } from "@/lib/newsletters";
import { Composer } from "./composer";

const date = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" });
const statuses = { sent: "Aceptada por Resend", failed: "Rechazada", sending: "Sin confirmar", unknown: "Sin confirmar" };

export default async function EmailsAdminPage({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const user = await requireAdmin();
  const { pagina } = await searchParams;
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.max(1, Number(pagina)) : 1;
  let campaigns: CampaignRecord[] = [];
  let unavailable = false;
  let total = 0;
  try {
    const { data, error, count } = await createAdminClient().from("email_campaigns")
      .select("id, subject, audience, recipients_count, sent_at, created_at, delivery_status", { count: "exact" })
      .eq("is_test", false).order("created_at", { ascending: false }).order("id").range((page - 1) * 25, page * 25 - 1);
    campaigns = data ?? [];
    total = count ?? 0;
    unavailable = Boolean(error);
  } catch {
    unavailable = true;
  }

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Newsletters</h1>
      <p className="mt-3 text-muted-foreground">Escribe una campaña y envíala a los miembros que se han suscrito.</p>
      <Composer adminEmail={user.email ?? null} />
      <section className="mt-10">
        <h2 className="mb-4 font-heading text-2xl font-bold">Historial de campañas</h2>
        {unavailable && <p role="alert" className="glass p-5 text-rose-300">No pudimos cargar el historial.</p>}
        {!unavailable && campaigns.length === 0 && <EmptyState>No hay campañas en esta página.</EmptyState>}
        {campaigns.length > 0 && (
          <div className="glass overflow-x-auto">
            <table className="w-full min-w-[39rem] text-left text-sm">
              <thead className="border-b border-white/10 text-muted-foreground"><tr>
                <th scope="col" className="p-4">Asunto</th><th scope="col" className="p-4">Audiencia</th><th scope="col" className="p-4">Destinatarios</th><th scope="col" className="p-4">Fecha</th><th scope="col" className="p-4">Estado</th>
              </tr></thead>
              <tbody>{campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-white/10 last:border-b-0">
                  <td className="p-4 font-medium [overflow-wrap:anywhere]">{campaign.subject}</td>
                  <td className="p-4">{audienceLabels[campaign.audience]}</td><td className="p-4">{campaign.recipients_count}</td>
                  <td className="p-4">{date.format(new Date(campaign.sent_at ?? campaign.created_at))}</td>
                  <td className="p-4">{statuses[campaign.delivery_status]}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!unavailable && (page > 1 || page * 25 < total) && (
          <nav aria-label="Páginas de campañas" className="mt-4 flex gap-4 text-sm">
            {page > 1 && <Link className="text-primary" href={`?pagina=${page - 1}`}>Anterior</Link>}
            <span>Página {page}</span>
            {page * 25 < total && <Link className="text-primary" href={`?pagina=${page + 1}`}>Siguiente</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
