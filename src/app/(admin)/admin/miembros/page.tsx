import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { MemberAvatar } from "@/components/members/member-avatar";
import { memberFilterLabels, memberFilters, type AdminMember, type MemberFilter } from "@/lib/admin-members";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";
import { MemberActions } from "./member-actions";
import { MemberCardDialog } from "./member-card-dialog";

const pageSize = 25;
const date = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: "Europe/Madrid" });

function href(filter: MemberFilter, search: string, page = 1) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("filtro", filter);
  if (search) params.set("q", search);
  if (page > 1) params.set("pagina", String(page));
  const query = params.toString();
  return `/admin/miembros${query ? `?${query}` : ""}`;
}

export default async function MembersAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string; q?: string; pagina?: string }>;
}) {
  const user = await requireAdmin();
  const { filtro, q, pagina } = await searchParams;
  const filter = memberFilters.find((value) => value === filtro) ?? "all";
  const search = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.max(1, Number(pagina)) : 1;
  let members: AdminMember[] = [];
  let unavailable = false;
  let total = 0;
  try {
    const { data, error, count } = await createAdminClient()
      .rpc("admin_members", { member_filter: filter, search_text: search }, { count: "exact" })
      .range((page - 1) * pageSize, page * pageSize - 1);
    members = data ?? [];
    total = count ?? 0;
    unavailable = Boolean(error);
  } catch {
    unavailable = true;
  }

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Miembros</h1>
      <p className="mt-3 text-muted-foreground">Gestiona las pruebas, el acceso y los roles de la comunidad.</p>
      <form className="mt-7 flex max-w-lg flex-wrap gap-2 sm:flex-nowrap" action="/admin/miembros" method="get">
        {filter !== "all" && <input type="hidden" name="filtro" value={filter} />}
        <label className="w-full"><span className="sr-only">Buscar por nombre o email</span>
          <input className="field" type="search" name="q" maxLength={120} defaultValue={search} placeholder="Buscar por nombre o email…" />
        </label>
        <button className="rounded-md border border-white/15 px-4 text-sm font-semibold hover:bg-white/10" type="submit">Buscar</button>
      </form>
      <nav aria-label="Filtrar miembros" className="my-5 flex flex-wrap gap-2">
        {memberFilters.map((value) => (
          <Link key={value} href={href(value, search)} aria-current={filter === value ? "page" : undefined}
            className={cn("rounded-full border border-white/10 px-4 py-2 text-sm hover:bg-white/10",
              filter === value && "border-primary/40 bg-primary/10 font-semibold text-primary")}>{memberFilterLabels[value]}</Link>
        ))}
      </nav>
      {unavailable && <p role="alert" className="glass p-5 text-rose-300">No pudimos cargar los miembros.</p>}
      {!unavailable && !members.length && <EmptyState>No hay miembros en esta vista.</EmptyState>}
      {members.length > 0 && (
        <div className="glass overflow-x-auto">
          <table className="w-full min-w-[57rem] text-left text-sm">
            <thead className="border-b border-white/10 text-muted-foreground"><tr>
              <th scope="col" className="p-4">Miembro</th><th scope="col" className="p-4">Estado y rol</th>
              <th scope="col" className="p-4">Último acceso</th><th scope="col" className="p-4">Prueba</th><th scope="col" className="p-4">Acciones</th>
            </tr></thead>
            <tbody>{members.map((member) => <MemberRow key={member.id} member={member} self={member.id === user.id} />)}</tbody>
          </table>
        </div>
      )}
      {!unavailable && (page > 1 || page * pageSize < total) && (
        <nav aria-label="Páginas de miembros" className="mt-5 flex items-center gap-4 text-sm">
          {page > 1 && <Link className="text-primary" href={href(filter, search, page - 1)}>Anterior</Link>}
          <span>Página {page}</span>
          {page * pageSize < total && <Link className="text-primary" href={href(filter, search, page + 1)}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}

function MemberRow({ member, self }: { member: AdminMember; self: boolean }) {
  const days = member.status === "trial" && member.trial_ends_at
    ? Math.max(0, Math.ceil((Date.parse(member.trial_ends_at) - Date.now()) / 86_400_000))
    : null;
  const name = member.full_name || "Sin nombre";
  const status = member.status === "active" ? "Activo" : member.status === "banned" ? "Baneado" : days === 0 ? "Prueba caducada" : "En prueba";

  return (
    <tr className="border-b border-white/10 align-top last:border-b-0">
      <td className="p-4">
        <div className="flex items-center gap-3">
          <MemberAvatar id={member.id} name={member.full_name} url={member.avatar_url} className="size-10 rounded-lg text-sm" />
          <div className="min-w-0"><p className="font-semibold [overflow-wrap:anywhere]">{name}</p>
            <p className="text-muted-foreground [overflow-wrap:anywhere]">{member.email ?? "Sin email"}</p></div>
        </div>
      </td>
      <td className="p-4"><p>{status}</p><p className="text-muted-foreground">{member.role === "admin" ? "Admin" : "Miembro"}</p></td>
      <td className="p-4">{member.last_seen_at ? date.format(new Date(member.last_seen_at)) : "Nunca"}</td>
      <td className="p-4">
        {days !== null ? <>{days} {days === 1 ? "día" : "días"}<p className="text-muted-foreground">{date.format(new Date(member.trial_ends_at!))}</p></>
          : member.status === "trial" ? "Sin fecha" : "—"}
      </td>
      <td className="p-4">
        <MemberCardDialog id={member.id} email={member.email} />
        {self ? <span className="text-muted-foreground">Tu cuenta</span> : member.status === "banned"
          ? <span className="text-muted-foreground">Acceso bloqueado</span> : <MemberActions member={member} />}
      </td>
    </tr>
  );
}
