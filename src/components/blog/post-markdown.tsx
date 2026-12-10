import { renderPostContent } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export function PostMarkdown({ content, format, className }: { content: string; format?: "markdown" | "html"; className?: string }) {
  return (
    <div className={cn("prose prose-invert max-w-none prose-a:text-primary prose-headings:font-heading prose-headings:tracking-tight prose-pre:whitespace-pre-wrap [overflow-wrap:anywhere]", className)}
      dangerouslySetInnerHTML={{ __html: renderPostContent(content, format) }} />
  );
}
