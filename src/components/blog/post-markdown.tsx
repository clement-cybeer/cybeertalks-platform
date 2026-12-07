import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export function PostMarkdown({ content, className }: { content: string; className?: string }) {
  return (
    <div className={cn("prose prose-invert max-w-none prose-a:text-primary prose-headings:font-heading prose-headings:tracking-tight prose-pre:whitespace-pre-wrap [overflow-wrap:anywhere]", className)}
      dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
  );
}
