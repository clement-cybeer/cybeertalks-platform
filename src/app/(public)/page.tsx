import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <section className="rounded-3xl bg-accent px-7 py-16 sm:px-12 sm:py-24">
      <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
        Cybeertalks · El bar virtual de los emprendedores
      </h1>
      <Button asChild className="mt-8">
        <Link href="/login">Iniciar sesión</Link>
      </Button>
    </section>
  );
}
