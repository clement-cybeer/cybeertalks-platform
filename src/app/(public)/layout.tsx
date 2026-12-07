import type { ReactNode } from "react";
import Link from "next/link";
import { PublicHeader } from "./public-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicHeader />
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
