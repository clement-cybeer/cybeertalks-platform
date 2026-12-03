"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { AdminMember, MemberChange } from "@/lib/admin-members";
import { changeMember } from "./actions";

export function MemberActions({ member }: { member: AdminMember }) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();

  function apply(action: MemberChange) {
    if (action === "ban" && !window.confirm("¿Banear esta cuenta y bloquear su acceso al bar?")) return;
    if (action === "make_admin" && !window.confirm("¿Dar acceso al panel de administración a este miembro?")) return;
    setFeedback(undefined);
    startTransition(async () => {
      try {
        setFeedback(await changeMember({ id: member.id, action }));
      } catch {
        setFeedback({ success: false, message: "No pudimos completar el cambio." });
      }
    });
  }

  return (
    <>
      <div className="flex max-w-sm flex-wrap gap-1.5">
        {member.status === "trial" && <>
          <Button type="button" className="h-8 px-3" disabled={pending} onClick={() => apply("activate")}>Activar</Button>
          <Button type="button" className="h-8 px-3" variant="outline" disabled={pending} onClick={() => apply("extend_trial")}>+15 días</Button>
        </>}
        <Button type="button" className="h-8 px-3" variant="outline" disabled={pending}
          onClick={() => apply(member.role === "admin" ? "make_member" : "make_admin")}>{member.role === "admin" ? "Hacer miembro" : "Hacer admin"}</Button>
        <Button type="button" className="h-8 px-3 text-rose-300" variant="outline" disabled={pending} onClick={() => apply("ban")}>Banear</Button>
      </div>
      {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-2 ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
    </>
  );
}
