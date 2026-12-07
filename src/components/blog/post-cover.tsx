import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function PostCover({ src, className }: { src: string | null; className?: string }) {
  return (
    <div className={cn("relative grid aspect-video place-items-center overflow-hidden bg-linear-to-br from-primary/10 to-[#171b44]", className)}>
      {src
        ? <Image unoptimized src={src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" referrerPolicy="no-referrer" />
        : <BookOpen size={35} className="text-primary" aria-hidden />}
    </div>
  );
}
