import "server-only";

import { Resend } from "resend";
import { requiredEnv } from "./env";

export function getResend() {
  return {
    client: new Resend(requiredEnv("RESEND_API_KEY")),
    fromEmail: requiredEnv("RESEND_FROM_EMAIL"),
  };
}
