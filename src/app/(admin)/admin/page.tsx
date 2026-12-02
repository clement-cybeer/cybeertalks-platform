import { requireAdmin } from "@/lib/supabase/access";

export default async function AdminPage() {
  const user = await requireAdmin();

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight">Administración</h1>
      <p className="mt-4 text-muted-foreground">Sesión iniciada como {user.email ?? user.id}.</p>
    </section>
  );
}
