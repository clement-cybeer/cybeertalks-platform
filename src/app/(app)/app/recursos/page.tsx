import { requireMember } from "@/lib/supabase/membership";
import { ResourceLibrary } from "./resource-library";

export default async function ResourcesPage() {
  const { supabase } = await requireMember();
  const { data, error } = await supabase.from("resources")
    .select("id, title, description, category, type, external_url")
    .eq("is_published", true).order("created_at", { ascending: false });

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">El Cajón</h1>
      <p className="mt-3 text-muted-foreground">Plantillas, charlas y herramientas que compartimos en el bar.</p>
      {error
        ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar los recursos.</p>
        : <ResourceLibrary resources={data ?? []} />}
    </>
  );
}
