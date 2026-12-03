import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AppPage() {
  return (
    <section className="glass max-w-3xl p-7 sm:p-10">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Bienvenido al bar</h1>
      <p className="mt-4 text-muted-foreground">Presenta lo que haces en tu tarjeta y conoce a la gente de Cybeertalks.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href="/app/perfil">Editar mi perfil</Link></Button>
        <Button asChild variant="outline"><Link href="/app/miembros">Ver miembros</Link></Button>
      </div>
    </section>
  );
}
