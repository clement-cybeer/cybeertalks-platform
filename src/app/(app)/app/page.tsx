import { requireUser } from "@/lib/supabase/access";

export default async function DashboardPage() {
  const { user } = await requireUser();

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight">Panel privado</h1>
      <p className="mt-4 text-muted-foreground">Sesión iniciada como {user.email ?? user.id}.</p>
    </section>
  );
}
