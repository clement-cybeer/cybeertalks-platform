export function getAdminEmails() {
  return Array.from(new Set((process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean)));
}
