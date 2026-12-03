import { requireMember } from "@/lib/supabase/membership";
import type { DirectoryMember } from "@/lib/member-profile";
import { Directory } from "./directory";

export default async function MembersPage() {
  const { supabase } = await requireMember();
  const members: DirectoryMember[] = [];
  let failed = false;

  const pageSize = 250;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.rpc("member_directory").range(offset, offset + pageSize - 1);
    if (error) {
      failed = true;
      break;
    }
    const page = (data ?? []) as DirectoryMember[];
    members.push(...page);
    if (page.length < pageSize) break;
  }

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Miembros</h1>
      <p className="mt-3 text-muted-foreground">Encuentra a la gente del bar por ciudad, sector o lo que sabe hacer.</p>
      {failed
        ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar el directorio. Vuelve a intentarlo.</p>
        : <Directory members={members} />}
    </>
  );
}
