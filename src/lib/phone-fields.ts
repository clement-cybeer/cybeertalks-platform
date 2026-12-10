import { parsePhoneNumberFromString } from "libphonenumber-js/min";

export const phonePrefixes = [
  ["+34", "España"], ["+33", "Francia"], ["+39", "Italia"], ["+44", "Reino Unido"],
  ["+1", "Canadá/EE.UU."], ["+52", "México"], ["+54", "Argentina"], ["+57", "Colombia"],
  ["+351", "Portugal"], ["+49", "Alemania"],
] as const;

export function splitPhone(international: string) {
  const digits = international.replace(/^\+/, "");
  const parsed = parsePhoneNumberFromString(`+${digits}`);
  const prefix = parsed ? `+${parsed.countryCallingCode}` : "+34";
  return { prefix, number: parsed ? digits.slice(prefix.length - 1) : digits };
}
