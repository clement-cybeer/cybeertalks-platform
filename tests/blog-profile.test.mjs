import assert from "node:assert/strict";
import { test } from "node:test";
import { coverKeyPattern, estimateReadingMinutes, postSchema, postSlug } from "../src/lib/blog.ts";
import { cleanWhatsApp, createWhatsAppLink, emptyProfile, formatWhatsApp, profileSchema, validLinkedIn } from "../src/lib/member-profile.ts";

test("blog slugs are canonical and reading time is rounded up", () => {
  assert.equal(postSlug("¡Cañas, café y Málaga!"), "canas-cafe-y-malaga");
  assert.equal(postSlug("🍺"), "articulo");
  assert.ok(postSlug("artículo ".repeat(20)).length <= 80);
  assert.equal(estimateReadingMinutes("hola ".repeat(221)), 2);
  assert.equal(estimateReadingMinutes(""), 1);
  assert.equal(postSchema.safeParse({ title: "Hola", excerpt: "Resumen", content_markdown: "Texto", is_published: false }).success, true);
  assert.equal(coverKeyPattern.test("00000000-0000-4000-8000-000000000001-portada.webp"), true);
  assert.equal(coverKeyPattern.test("../portada.webp"), false);
});

test("profile normalizes LinkedIn and WhatsApp for saving and preview", () => {
  assert.equal(validLinkedIn("es.linkedin.com/in/ana"), "https://es.linkedin.com/in/ana");
  assert.equal(validLinkedIn("https://www.linkedin.com/in/ana"), "https://www.linkedin.com/in/ana");
  assert.equal(validLinkedIn("linkedin.com.example.invalid/in/ana"), null);
  assert.equal(validLinkedIn("https://example.invalid@linkedin.com/in/ana"), null);
  assert.equal(cleanWhatsApp("00 34 (600) 123-456"), "34600123456");
  assert.equal(formatWhatsApp("00 34 (600) 123-456"), "+34600123456");
  assert.equal(cleanWhatsApp("llámame 34600123456"), null);
  assert.equal(createWhatsAppLink("34600123456", "Ana María"), "https://wa.me/34600123456?text=Hola%20Ana%20Mar%C3%ADa%2C%20te%20escribo%20desde%20Cybeertalks");
  const input = { ...emptyProfile, full_name: "Ana", linkedin_url: "linkedin.com/in/ana", whatsapp_phone: "+34 600 123 456", show_whatsapp: true };
  const saved = profileSchema.parse(input);
  assert.equal(saved.linkedin_url, "https://linkedin.com/in/ana");
  assert.equal(saved.whatsapp_phone, "+34600123456");
  assert.equal(profileSchema.safeParse({ ...input, whatsapp_phone: "" }).success, false);
});
