"use client";

import { useId, useRef, useState } from "react";
import { MemberCard } from "@/components/members/member-card";
import { Button } from "@/components/ui/button";
import type { DirectoryMember } from "@/lib/member-profile";
import { loadMemberCard } from "./actions";

export function MemberCardDialog({ id, email }: { id: string; email: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [member, setMember] = useState<DirectoryMember & { looking_for: string }>();
  const [failed, setFailed] = useState(false);

  async function open() {
    if (!dialog.current || dialog.current.open) return;
    setMember(undefined);
    setFailed(false);
    dialog.current.showModal();
    try {
      const result = await loadMemberCard(id);
      if (result) setMember(result);
      else setFailed(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <Button type="button" className="mb-2 h-8 px-3" variant="outline" aria-haspopup="dialog" onClick={() => void open()}>Ver tarjeta</Button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto max-h-[85dvh] w-[min(34rem,calc(100%-2rem))] overflow-auto rounded-2xl border border-white/15 bg-background p-5 text-foreground backdrop:bg-black/65">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="font-heading text-lg font-bold">Tarjeta de miembro</h2>
          <form method="dialog"><Button type="submit" variant="outline" autoFocus>Cerrar</Button></form>
        </div>
        {failed ? <p role="alert" className="text-rose-300">No pudimos cargar la tarjeta.</p>
          : member ? <MemberCard member={member} details={{ email, lookingFor: member.looking_for }} />
            : <p role="status" className="text-muted-foreground">Cargando tarjeta…</p>}
      </dialog>
    </>
  );
}
