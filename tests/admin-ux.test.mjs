import assert from "node:assert/strict";
import { test } from "node:test";
import { splitPhone } from "../src/lib/phone-fields.ts";
import { renderPostContent, hasPostText } from "../src/lib/markdown.ts";
import { exportContacts } from "../src/lib/whatsapp-contacts.ts";

test("splits new and legacy international phone numbers", () => {
  assert.deepEqual(splitPhone(""), { prefix: "+34", number: "" });
  assert.deepEqual(splitPhone("+34600000000"), { prefix: "+34", number: "600000000" });
  assert.deepEqual(splitPhone("351912345678"), { prefix: "+351", number: "912345678" });
  assert.deepEqual(splitPhone("+61412345678"), { prefix: "+61", number: "412345678" });
});

test("supports legacy Markdown and sanitizes visual HTML", () => {
  assert.match(renderPostContent("## Título\n\n**Hola**"), /<h2>Título<\/h2>/);
  const html = renderPostContent('<h3 onclick="alert(1)">Título</h3><p><strong>Hola</strong> <a href="javascript:alert(1)">enlace</a> 🍻</p><script>bad()</script>', "html");
  assert.match(html, /<h3>Título<\/h3>/);
  assert.match(html, /<strong>Hola<\/strong>/);
  assert.doesNotMatch(html, /onclick|javascript|script|bad\(\)/);
  assert.equal(hasPostText("<p>&nbsp;<br></p>"), false);
  assert.equal(hasPostText("<p>🍻</p>"), true);
});

test("vCard output escapes names and preserves international phones", () => {
  const vcf = exportContacts([{ id: "1", name: "Ana; López,\nGrupo", phone: "+34600000000" }]);
  assert.match(vcf, /FN:Ana\\; López\\,\\nGrupo\r\n/);
  assert.match(vcf, /TEL;TYPE=CELL:\+34600000000\r\nEND:VCARD\r\n/);
});
