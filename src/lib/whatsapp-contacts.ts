export type WhatsAppContact = { id: string; name: string; phone: string };

export function exportContacts(contacts: WhatsAppContact[]) {
  const escape = (text: string) => text.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");
  return contacts.map(({ name, phone }) => [
    "BEGIN:VCARD", "VERSION:3.0", `N:${escape(name)};;;;`, `FN:${escape(name)}`,
    `TEL;TYPE=CELL:${phone}`, "END:VCARD", "",
  ].join("\r\n")).join("");
}
