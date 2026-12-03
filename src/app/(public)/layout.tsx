import type { ReactNode } from "react";
import { Beer, Menu } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const links = [
  ["Qué es", "que-es"], ["Qué hacemos", "que-hacemos"], ["Para quién", "para-quien"],
  ["Podcast", "podcast"], ["Cómo entrar", "como-entrar"],
];

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-background/85 backdrop-blur-xl">
        <div className="shell flex h-17 items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
              <Beer size={17} aria-hidden />
            </span>
            <span>Cybeer<span className="text-primary">talks.</span></span>
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {links.map(([label, id]) => <Link key={id} href={`/#${id}`} className="text-sm text-muted-foreground hover:text-white">{label}</Link>)}
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <Link href="/login" className="hidden text-sm font-medium text-muted-foreground hover:text-white sm:inline">Entrar</Link>
            <Button asChild className="h-9 px-3 sm:px-4"><Link href="/#solicitud">Quiero entrar</Link></Button>
            <details className="relative lg:hidden">
              <summary aria-label="Menú" className="grid size-9 cursor-pointer list-none place-items-center rounded-md text-white hover:bg-white/10 [&::-webkit-details-marker]:hidden">
                <Menu size={21} aria-hidden />
              </summary>
              <nav aria-label="Principal móvil" className="absolute right-0 top-full mt-2 grid w-48 gap-1 rounded-xl border border-white/10 bg-[#141838] p-2 shadow-xl">
                {links.map(([label, id]) => <Link key={id} href={`/#${id}`} className="rounded-md px-3 py-2 text-sm hover:bg-white/10">{label}</Link>)}
                <Link href="/login" className="rounded-md px-3 py-2 text-sm hover:bg-white/10 sm:hidden">Entrar</Link>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-white/10">
        <div className="shell flex flex-wrap items-center justify-between gap-5 py-8">
          <Link href="/" className="font-heading text-lg font-extrabold">Cybeer<span className="text-primary">talks.</span></Link>
          <nav aria-label="Información legal" className="flex gap-5 text-sm text-muted-foreground">
            <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
            <Link href="/aviso-legal" className="hover:text-white">Aviso legal</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
