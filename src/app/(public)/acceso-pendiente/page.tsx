import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getMemberSession } from "@/lib/supabase/membership";
import { createClient } from "@/lib/supabase/server";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/login");
}

export default async function PendingAccessPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  if (session.allowed) redirect("/app");

  return (
    <section className="shell flex justify-center py-16 sm:py-24">
      <div className="glass w-full max-w-xl p-7 sm:p-10">
        <LockKeyhole className="text-primary" aria-hidden />
        <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Acceso pendiente</h1>
        <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
          Cybeertalks es una comunidad por invitación. Si quieres sentarte a la barra, cuéntanos un poco de ti y hablaremos contigo.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild><Link href="/#solicitud">Pedir entrada</Link></Button>
          <form action={signOut}><Button type="submit" variant="outline">Cerrar sesión</Button></form>
        </div>
      </div>
    </section>
  );
}
