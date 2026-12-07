import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Resource } from "@/lib/resources";
import { ResourceEditor } from "./resource-editor";

export default async function AdminResourcesPage() {
  await requireAdmin();
  let resources: Resource[] = [];
  let unavailable = false;
  try {
    const { data, error } = await createAdminClient().from("resources")
      .select("id, title, description, category, type, file_key, external_url, is_published, created_at")
      .order("created_at", { ascending: false });
    resources = data ?? [];
    unavailable = Boolean(error);
  } catch {
    unavailable = true;
  }

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Recursos</h1>
      <p className="mt-3 text-muted-foreground">Añade contenido a El Cajón y controla qué recursos ven los miembros.</p>
      {unavailable ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar los recursos.</p> : (
        <div className="mt-8 grid items-start gap-5 xl:grid-cols-2">
          <section className="glass p-6"><h2 className="mb-5 font-heading text-xl font-bold">Nuevo recurso</h2><ResourceEditor /></section>
          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold">Recursos existentes</h2>
            {!resources.length && <EmptyState>Aún no hay recursos.</EmptyState>}
            {resources.map((resource) => (
              <details key={resource.id} className="glass p-5">
                <summary className="cursor-pointer font-semibold [overflow-wrap:anywhere]">{resource.title} <span className="text-sm font-normal text-muted-foreground">· {resource.is_published ? "Publicado" : "Borrador"}</span></summary>
                <div className="mt-5">
                  <ResourceEditor key={JSON.stringify(resource)} resource={resource} />
                </div>
              </details>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
