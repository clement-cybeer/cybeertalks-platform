import Image from "next/image";
import { BriefcaseBusiness, MapPin, MessageCircle, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cleanWhatsApp, createWhatsAppLink, googleAvatar, validLinkedIn, type DirectoryMember } from "@/lib/member-profile";

export function MemberCard({ member }: { member: DirectoryMember }) {
  const name = member.full_name.trim();
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const uploadPath = `/api/avatars/${member.id}`;
  const avatar = member.avatar_url === uploadPath || member.avatar_url?.startsWith(`${uploadPath}?v=`)
    ? member.avatar_url
    : googleAvatar(member.avatar_url);
  const linkedin = validLinkedIn(member.linkedin_url);
  const phone = cleanWhatsApp(member.whatsapp_phone ?? "");

  return (
    <article className="glass flex min-w-0 flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="relative grid size-15 shrink-0 place-items-center overflow-hidden rounded-xl border border-primary/20 bg-primary/10 font-heading text-lg font-bold text-primary">
          {avatar
            ? <Image src={avatar} alt="" fill sizes="60px" unoptimized className="object-cover" referrerPolicy="no-referrer" />
            : initials || <UserRound size={23} aria-hidden />}
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-extrabold [overflow-wrap:anywhere]">{name || "Tu nombre"}</h2>
          {member.headline && <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{member.headline}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {member.city && <span className="inline-flex items-center gap-1 [overflow-wrap:anywhere]"><MapPin size={14} className="shrink-0" aria-hidden />{member.city}</span>}
            {member.sector && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary [overflow-wrap:anywhere]">{member.sector}</span>}
          </div>
        </div>
      </div>
      {member.can_help_with && (
        <div className="border-t border-white/10 pt-4">
          <p className="text-sm font-semibold">En qué puedo ayudar</p>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{member.can_help_with}</p>
        </div>
      )}
      {(linkedin || phone) && (
        <div className="mt-auto flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {linkedin && <Button asChild variant="outline" className="h-9 gap-2 px-3">
            <a href={linkedin} target="_blank" rel="noopener noreferrer"><BriefcaseBusiness size={15} aria-hidden /> LinkedIn</a>
          </Button>}
          {phone && <Button asChild variant="outline" className="h-9 gap-2 px-3">
            <a href={createWhatsAppLink(phone, name)} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} aria-hidden /> WhatsApp</a>
          </Button>}
        </div>
      )}
    </article>
  );
}
