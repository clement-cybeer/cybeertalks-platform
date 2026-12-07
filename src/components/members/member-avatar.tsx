import Image from "next/image";
import { UserRound } from "lucide-react";
import { googleAvatar } from "@/lib/member-profile";
import { cn } from "@/lib/utils";

export function MemberAvatar({ id, name, url, previewUrl, className }: { id: string; name: string; url: string | null; previewUrl?: string; className?: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const uploadPath = `/api/avatars/${id}`;
  const storedAvatar = url === uploadPath || url?.startsWith(`${uploadPath}?v=`) ? url : googleAvatar(url);
  const avatar = previewUrl ?? storedAvatar;

  return (
    <div className={cn("relative grid size-15 shrink-0 place-items-center overflow-hidden rounded-xl border border-primary/20 bg-primary/10 font-heading text-lg font-bold text-primary", className)}>
      {avatar
        ? <Image src={avatar} alt="" fill sizes="60px" unoptimized className="object-cover" referrerPolicy="no-referrer" />
        : initials || <UserRound size={20} aria-hidden />}
    </div>
  );
}
