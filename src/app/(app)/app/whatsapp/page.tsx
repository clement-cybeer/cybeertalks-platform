import { EmptyState } from "@/components/ui/empty-state";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireMember } from "@/lib/supabase/membership";
import { whatsappInviteSchema, type WhatsAppGroup } from "@/lib/whatsapp-groups";

export default async function WhatsAppPage() {
  const { supabase } = await requireMember();
  const { data, error } = await supabase.from("whatsapp_groups").select("id, name, tag, description, invite_url")
    .eq("is_active", true).order("sort_order").order("name").order("id");
  const groups = (data ?? []) as Pick<WhatsAppGroup, "id" | "name" | "tag" | "description" | "invite_url">[];

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Grupos de WhatsApp</h1>
      <p className="mt-3 text-muted-foreground">Únete a las conversaciones del bar que más te interesen.</p>
      {error && <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar los grupos. Vuelve a intentarlo.</p>}
      {!error && groups.length === 0 && <EmptyState className="mt-8">Aún no hay grupos activos.</EmptyState>}
      {!error && groups.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {groups.map((group) => {
            const invite = whatsappInviteSchema.safeParse(group.invite_url);
            return (
              <article key={group.id} className="glass flex min-w-0 flex-col items-start gap-4 p-6">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">{group.tag}</span>
                <div>
                  <h2 className="font-heading text-xl font-bold [overflow-wrap:anywhere]">{group.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{group.description}</p>
                </div>
                {invite.success && <Button asChild className="mt-auto gap-2">
                  <a href={invite.data} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden /> Unirme al grupo</a>
                </Button>}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
