import type { ReactNode } from "react";
import Link from "next/link";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-white/10">
        <div className="shell py-5"><Link href="/" className="font-heading text-lg font-extrabold">Cybeertalks</Link></div>
      </header>
      <main className="shell py-14">{children}</main>
    </>
  );
}
