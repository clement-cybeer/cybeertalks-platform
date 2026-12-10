import { estimateReadingMinutes } from "@/lib/blog";

const date = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "Europe/Madrid" });

export function PostMeta({ publishedAt, content, format }: { publishedAt: string | null; content: string; format?: "markdown" | "html" }) {
  return (
    <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
      {publishedAt && <><time dateTime={publishedAt}>{date.format(new Date(publishedAt))}</time><span aria-hidden>·</span></>}
      <span>{estimateReadingMinutes(format === "html" ? content.replace(/<[^>]*>/g, " ") : content)} min de lectura</span>
    </p>
  );
}
