import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/lib/supabase/access";
import { createAdminClient } from "@/lib/supabase/admin";
import type { WhatsAppGroup } from "@/lib/whatsapp-groups";
import { cleanWhatsApp } from "@/lib/member-profile";
import type { WhatsAppContact } from "@/lib/whatsapp-contacts";
import { Contacts } from "./contacts";
import { GroupEditor } from "./group-editor";

async function loadContacts() {
  const contacts: WhatsAppContact[] = [];
  const db = createAdminClient();
  const cutoff = new Date().toISOString();
  const size = 250;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await db.from("profiles").select("id, full_name, whatsapp_phone")
      .eq("show_whatsapp", true).neq("whatsapp_phone", "")
      .or(`status.eq.active,and(status.eq.trial,or(trial_ends_at.is.null,trial_ends_at.gt.${cutoff}))`)
      .order("full_name").order("id").range(offset, offset + size - 1);
    if (error) throw error;
    for (const row of data) {
      const phone = cleanWhatsApp(row.whatsapp_phone);
      if (phone) contacts.push({ id: row.id, name: row.full_name.trim() || `+${phone}`, phone: `+${phone}` });
    }
    if (data.length < size) return contacts;
  }
}

export default async function WhatsAppAdminPage() {
  await requireAdmin();
  const contactsPromise = loadContacts().catch(() => null);
  let groups: WhatsAppGroup[] = [];
  let unavailable = false;

  try {
    const { data, error } = await createAdminClient().from("whatsapp_groups").select("*")
      .order("sort_order").order("name").order("id");
    groups = data ?? [];
    unavailable = Boolean(error);
  } catch {
    unavailable = true;
  }

  const contacts = await contactsPromise;

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Grupos de WhatsApp</h1>
      <p className="mt-3 text-muted-foreground">Gestiona qué grupos aparecen en la comunidad y sus enlaces de invitación.</p>
      {unavailable
        ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No se pudieron cargar los grupos de WhatsApp.</p>
        : (
          <div className="mt-8 grid items-start gap-5 xl:grid-cols-2">
            <section className="glass p-6">
              <h2 className="mb-5 font-heading text-xl font-bold">Nuevo grupo</h2>
              <GroupEditor />
            </section>
            <section className="space-y-3" aria-labelledby="existing-groups">
              <h2 className="font-heading text-xl font-bold" id="existing-groups">Grupos existentes</h2>
              {groups.length === 0 && <EmptyState>Aún no hay grupos.</EmptyState>}
              {groups.map((group) => (
                <details key={group.id} className="glass p-5">
                  <summary className="cursor-pointer font-semibold">
                    {group.name} <span className="ml-1 text-sm font-normal text-muted-foreground">· {group.is_active ? "Activo" : "Inactivo"}</span>
                  </summary>
                  <div className="mt-5"><GroupEditor key={group.updated_at} group={group} /></div>
                </details>
              ))}
            </section>
          </div>
        )}
      <Contacts contacts={contacts ?? []} failed={contacts === null} />
    </>
  );
}
