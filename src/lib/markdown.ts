import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export function renderMarkdown(markdown: string) {
  return sanitizeHtml(marked.parse(markdown, { async: false }), {
    allowedTags: ["p", "h1", "h2", "h3", "h4", "strong", "em", "del", "ul", "ol", "li", "blockquote", "a", "pre", "code", "br", "hr"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
  });
}
