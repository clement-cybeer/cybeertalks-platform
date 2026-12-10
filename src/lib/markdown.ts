import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export function sanitizeRichText(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "h1", "h2", "h3", "h4", "strong", "em", "del", "ul", "ol", "li", "blockquote", "a", "pre", "code", "br", "hr"],
    transformTags: { b: "strong", i: "em" },
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
  });
}

export function renderMarkdown(markdown: string) {
  return sanitizeRichText(marked.parse(markdown, { async: false }));
}

export function renderPostContent(content: string, format: "markdown" | "html" = "markdown") {
  return format === "html" ? sanitizeRichText(content) : renderMarkdown(content);
}

export function hasPostText(html: string) {
  return Boolean(sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;|\u00a0/g, " ").trim());
}
