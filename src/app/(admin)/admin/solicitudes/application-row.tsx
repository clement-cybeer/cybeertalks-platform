"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { applicationStatuses, applicationStatusLabels, type Application } from "@/lib/applications";
import { approveApplication, saveApplication } from "./actions";

const formatDate = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: "Europe/Madrid" });

export function ApplicationRow({ application }: { application: Application }) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string }>();
  const canApprove = application.status === "new" || application.status === "call_pending";

  function run(action: () => Promise<{ success: boolean; message: string }>) {
    setFeedback(undefined);
    startTransition(async () => {
      try {
        setFeedback(await action());
      } catch {
        setFeedback({ success: false, message: "Se interrumpió la operación. Vuelve a intentarlo." });
      }
    });
  }

  return (
    <tr className="border-b border-white/10 align-top last:border-b-0">
      <td className="w-1/4 p-4">
        <p className="font-semibold">{application.name}</p>
        <a className="mt-1 inline-block break-all text-primary hover:underline" href={`mailto:${application.email}`}>{application.email}</a>
        <p className="mt-2 text-muted-foreground">{formatDate.format(new Date(application.created_at))}</p>
      </td>
      <td className="w-1/3 p-4 break-words">
        <p className="font-semibold [overflow-wrap:anywhere]">{application.occupation}</p>
        <details className="mt-2 text-muted-foreground">
          <summary className="cursor-pointer">Ver motivación</summary>
          <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{application.motivation}</p>
        </details>
      </td>
      <td className="p-4">
        <form key={`${application.status}:${application.internal_notes}`} className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          run(() => saveApplication({
            id: application.id,
            notes: fields.get("notes"),
            status: fields.get("status"),
            currentStatus: application.status,
          }));
        }}>
          <label className="grid gap-1">
            Estado
            <select name="status" defaultValue={application.status} className="field" disabled={pending}>
              {applicationStatuses.filter((status) => status !== "trial" || status === application.status).map((status) => (
                <option key={status} value={status}>{applicationStatusLabels[status]}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            Notas internas
            <textarea name="notes" rows={2} maxLength={5000} className="field" defaultValue={application.internal_notes} disabled={pending} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="outline" disabled={pending}>Guardar cambios</Button>
            {canApprove && <Button type="button" disabled={pending} onClick={() => run(() => approveApplication(application.id))}>
              Aprobar e invitar (Prueba 30 días)
            </Button>}
          </div>
        </form>
        {feedback && <p role={feedback.success ? "status" : "alert"} className={`mt-3 ${feedback.success ? "text-emerald-300" : "text-rose-300"}`}>{feedback.message}</p>}
      </td>
    </tr>
  );
}
