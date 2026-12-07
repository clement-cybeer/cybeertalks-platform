"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardList, FolderOpen, Mail, MessageCircle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin/solicitudes", label: "Solicitudes", Icon: ClipboardList },
  { href: "/admin/miembros", label: "Miembros", Icon: Users },
  { href: "/admin/whatsapp", label: "WhatsApp", Icon: MessageCircle },
  { href: "/admin/recursos", label: "Recursos", Icon: FolderOpen },
  { href: "/admin/blog", label: "Blog", Icon: BookOpen },
  { href: "/admin/emails", label: "Emails", Icon: Mail },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administración" className="flex flex-wrap gap-1.5 lg:flex-col">
      {links.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
          className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-white/10 hover:text-white",
            pathname === href && "bg-primary/15 font-semibold text-primary hover:text-primary")}>
          <Icon size={17} aria-hidden /> {label}
        </Link>
      ))}
    </nav>
  );
}
