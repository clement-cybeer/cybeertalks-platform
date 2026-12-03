import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { requireMember } from "@/lib/supabase/membership";
import { MemberNav } from "./member-nav";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { supabase, admin } = await requireMember();
  const { error } = await supabase.rpc("touch_member_profile");
  if (error) console.error("Could not update member activity", error.code);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-[#141838]/80 p-5 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <Brand href="/app" />
        <MemberNav admin={admin} />
      </aside>
      <main className="mx-auto w-full max-w-7xl min-w-0 px-5 py-9 sm:px-8 lg:px-10 lg:py-12">{children}</main>
    </div>
  );
}
