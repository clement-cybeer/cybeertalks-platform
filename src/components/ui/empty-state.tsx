import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("glass flex items-start gap-3 p-5 text-sm text-muted-foreground", className)}>
      <Inbox size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
