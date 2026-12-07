"use client";

import { BookOpen, FolderOpen, House, MessageCircle, Settings, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/app", label: "Inicio", Icon: House },
  { href: "/app/miembros", label: "Miembros", Icon: UsersRound },
  { href: "/app/whatsapp", label: "Grupos WhatsApp", Icon: MessageCircle },
  { href: "/app/recursos", label: "El Cajón", Icon: FolderOpen },
  { href: "/blog", label: "Blog", Icon: BookOpen },
  { href: "/app/perfil", label: "Mi Perfil", Icon: UserRound },
];

const adminLink = { href: "/admin", label: "Admin", Icon: Settings };

export function MemberNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Comunidad" className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
      {(admin ? [...links, adminLink] : links).map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
          className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-white/10 hover:text-white",
            pathname === href && "bg-primary/10 font-semibold text-primary hover:text-primary")}>
          <Icon size={17} aria-hidden />{label}
        </Link>
      ))}
    </nav>
  );
}
