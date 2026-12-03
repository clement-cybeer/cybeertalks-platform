import Image from "next/image";
import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight">
      <Image src="/images/logo.png" alt="" width={36} height={36} className="rounded-lg border border-white/10" />
      <span>Cybeer<span className="text-primary">talks.</span></span>
    </Link>
  );
}
