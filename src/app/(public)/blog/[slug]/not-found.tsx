import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ArticleNotFound() {
  return (
    <section className="shell py-16">
      <h1 className="font-heading text-3xl font-extrabold">Artículo no encontrado</h1>
      <p className="mt-3 text-muted-foreground">Este artículo no está disponible.</p>
      <Button asChild variant="outline" className="mt-6"><Link href="/blog">Volver al blog</Link></Button>
    </section>
  );
}
