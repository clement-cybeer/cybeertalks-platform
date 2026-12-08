"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

const links = [
  ["Qué es", "/#que-es"], ["El bar", "/#que-hacemos"], ["¿Es tu sitio?", "/#para-quien"],
  ["Podcast", "/#podcast"], ["Cómo entrar", "/#como-entrar"], ["Blog", "/blog"],
];

export function PublicHeader() {
  const menu = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-night/90 backdrop-blur-xl">
      <div className="shell flex h-17 items-center justify-between gap-3">
        <Brand />
        <nav aria-label="Principal" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {links.map(([label, href]) => <Link key={href} href={href} className="text-sm text-muted-foreground hover:text-white">{label}</Link>)}
        </nav>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/login" className="hidden text-sm font-medium text-muted-foreground hover:text-white sm:inline">Entrar</Link>
          <Button asChild className="h-9 rounded-full px-3 sm:px-5"><Link href="/#solicitud">Quiero entrar</Link></Button>
          <details ref={menu} className="relative lg:hidden">
            <summary aria-label="Menú" className="grid size-9 cursor-pointer list-none place-items-center rounded-md text-white hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <Menu size={21} aria-hidden />
            </summary>
            <nav aria-label="Principal móvil" className="absolute right-0 top-full mt-2 grid w-48 gap-1 rounded-xl border border-white/10 bg-surface p-2 shadow-xl">
              {links.map(([label, href]) => <Link key={href} href={href} onClick={closeMenu} className="rounded-md px-3 py-2 text-sm hover:bg-white/10">{label}</Link>)}
              <Link href="/login" onClick={closeMenu} className="rounded-md px-3 py-2 text-sm hover:bg-white/10 sm:hidden">Entrar</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
