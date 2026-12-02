import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cybeertalks · El bar virtual de los emprendedores",
  description: "El bar virtual de los emprendedores.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-dvh flex-col">
        <header className="border-b border-input/40">
          <div className="mx-auto max-w-5xl px-6 py-6">
            <Link href="/" className="text-xl font-bold tracking-tight">Cybeertalks</Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:py-24">{children}</main>
        <footer className="border-t border-input/40">
          <nav aria-label="Información legal" className="mx-auto flex max-w-5xl flex-wrap gap-6 px-6 py-6 text-sm text-muted-foreground">
            <Link className="hover:underline" href="/privacidad">Privacidad</Link>
            <Link className="hover:underline" href="/aviso-legal">Aviso legal</Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
