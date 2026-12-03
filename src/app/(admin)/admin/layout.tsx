import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/access";
import { Sidebar } from "./sidebar";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-[#111530] p-5 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <Link href="/" className="font-heading text-lg font-extrabold text-white">Cybeer<span className="text-primary">talks.</span></Link>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">Administración</p>
        <Sidebar />
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-12">
        <p className="mb-4 text-sm text-muted-foreground">{user.email}</p>
        {children}
      </main>
    </div>
  );
}
