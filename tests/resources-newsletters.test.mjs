import assert from "node:assert/strict";
import { test } from "node:test";
import { canAccessProfile } from "../src/lib/member-access.ts";
import { campaignSchema, formatNewsletter, renderNewsletterMarkdown } from "../src/lib/newsletters.ts";
import { resourceSchema, safeFilename, youtubeId } from "../src/lib/resources.ts";

test("banned and expired trial profiles cannot access private content", () => {
  assert.equal(canAccessProfile({ status: "banned", trial_ends_at: null }), false);
  assert.equal(canAccessProfile({ status: "trial", trial_ends_at: "2020-01-01T00:00:00Z" }), false);
  assert.equal(canAccessProfile({ status: "trial", trial_ends_at: "2099-01-01T00:00:00Z" }), true);
  assert.equal(canAccessProfile({ status: "active", trial_ends_at: null }), true);
});

test("video resources accept YouTube formats but reject lookalike domains", () => {
  assert.equal(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(youtubeId("https://youtu.be/dQw4w9WgXcQ?t=10"), "dQw4w9WgXcQ");
  assert.equal(youtubeId("https://www.youtube.com.example.invalid/watch?v=dQw4w9WgXcQ"), null);
  const fields = { title: "Charla de prueba", description: "Notas", type: "video", category: "charla", is_published: false };
  assert.equal(resourceSchema.safeParse({ ...fields, external_url: "javascript:alert(1)" }).success, false);
  assert.equal(safeFilename("../Guía de ventas.pdf"), "Guia-de-ventas.pdf");
});

test("newsletter renders safe markup and escapes the subject", () => {
  const markup = renderNewsletterMarkdown("**Hola**\n\n<script>alert(1)</script>\n\n[enlace](javascript:alert%281%29)");
  assert.match(markup, /<strong>Hola<\/strong>/);
  assert.doesNotMatch(markup, /<script|javascript:/i);
  const preferences = "https://bar.example.invalid/app/perfil";
  const { html, text } = formatNewsletter("<b>Asunto</b>", "Hola", preferences);
  assert.match(html, /&lt;b&gt;Asunto&lt;\/b&gt;/);
  assert.ok(html.includes(`href="${preferences}"`));
  assert.ok(text.includes(preferences));
});

test("newsletter input rejects invalid segments and header line breaks", () => {
  const campaign = {
    requestId: "00000000-0000-4000-8000-000000000001",
    subject: "Ciberbirra", body_markdown: "Nos vemos el martes", audience: "trial_only", mode: "campaign",
  };
  assert.equal(campaignSchema.safeParse(campaign).success, true);
  assert.equal(campaignSchema.safeParse({ ...campaign, audience: "all_accounts" }).success, false);
  assert.equal(campaignSchema.safeParse({ ...campaign, subject: "Hola\r\nBcc: other@example.invalid" }).success, false);
});
