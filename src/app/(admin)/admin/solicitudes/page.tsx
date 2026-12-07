import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { applicationStatuses, applicationStatusLabels, type Application } from "@/lib/applications";
import { cn } from "@/lib/utils";
import { ApplicationRow } from "./application-row";

const pageSize = 25;

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; pagina?: string }>;
}) {
  await requireAdmin();
  const { estado, pagina } = await searchParams;
  const status = applicationStatuses.find((value) => value === estado);
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.max(1, Number(pagina)) : 1;
  let applications: Application[] = [];
  let total = 0;
  let unavailable = false;

  try {
    let query = createAdminClient().from("applications")
      .select("id, name, email, occupation, motivation, status, internal_notes, created_at", { count: "exact" })
      .order("created_at", { ascending: false }).order("id");
    if (status) query = query.eq("status", status);
    const { data, error, count } = await query.range((page - 1) * pageSize, page * pageSize - 1);
    unavailable = Boolean(error);
    applications = data ?? [];
    total = count ?? 0;
  } catch {
    unavailable = true;
  }

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Solicitudes</h1>
      <p className="mt-3 text-muted-foreground">Revisa quién quiere entrar y gestiona su paso por el bar.</p>
      <nav aria-label="Filtrar por estado" className="my-7 flex flex-wrap gap-2">
        {[undefined, ...applicationStatuses].map((value) => (
          <Link key={value ?? "all"}
            href={value ? `?estado=${value}` : "/admin/solicitudes"}
            aria-current={status === value ? "page" : undefined}
            className={cn("rounded-full border border-white/10 px-4 py-2 text-sm hover:bg-white/10",
              status === value && "border-primary/40 bg-primary/10 font-semibold text-primary")}>
            {value ? applicationStatusLabels[value] : "Todas"}
          </Link>
        ))}
      </nav>
      {unavailable ? (
        <p role="alert" className="glass p-6 text-rose-200">No se pudieron cargar las solicitudes. Comprueba la conexión con Supabase y la migración.</p>
      ) : applications.length ? (
        <div className="glass overflow-x-auto">
          <table className="w-full min-w-[49rem] text-left text-sm">
            <caption className="sr-only">Solicitudes de entrada</caption>
            <thead className="border-b border-white/10 text-muted-foreground">
              <tr><th scope="col" className="p-4">Solicitante</th><th scope="col" className="p-4">Solicitud</th><th scope="col" className="p-4">Seguimiento</th></tr>
            </thead>
            <tbody>{applications.map((application) => <ApplicationRow key={application.id} application={application} />)}</tbody>
          </table>
        </div>
      ) : (
        <EmptyState>No hay solicitudes en esta vista.</EmptyState>
      )}
      {!unavailable && (page > 1 || page * pageSize < total) && (
        <nav aria-label="Páginas de solicitudes" className="mt-5 flex items-center gap-4 text-sm">
          {page > 1 && <Link className="text-primary" href={`?${status ? `estado=${status}&` : ""}pagina=${page - 1}`}>Anterior</Link>}
          <span>Página {page}</span>
          {page * pageSize < total && <Link className="text-primary" href={`?${status ? `estado=${status}&` : ""}pagina=${page + 1}`}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
