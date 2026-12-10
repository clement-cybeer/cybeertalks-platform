import "server-only";

import { S3Client } from "@aws-sdk/client-s3";

const r2Host = ".r2.cloudflarestorage.com";

export class R2ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "R2ConfigurationError";
  }
}

function requiredR2Env(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new R2ConfigurationError(`Falta configurar ${name}.`);
  return value;
}

function accountId(value: string) {
  if (/^[a-z0-9]+$/i.test(value)) return value.toLowerCase();

  const endpoint = URL.parse(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  const hostname = endpoint?.hostname ?? "";
  const id = hostname.endsWith(r2Host) ? hostname.slice(0, -r2Host.length) : "";
  if (endpoint && /^https?:$/.test(endpoint.protocol) &&
    !endpoint.username && !endpoint.password && !endpoint.port && /^[a-z0-9]+$/i.test(id)) {
    return id;
  }

  throw new R2ConfigurationError("R2_ACCOUNT_ID debe ser un ID de cuenta o un endpoint de Cloudflare R2.");
}

export function getR2() {
  const id = accountId(requiredR2Env("R2_ACCOUNT_ID"));
  const bucketName = requiredR2Env("R2_BUCKET_NAME");
  const client = new S3Client({
    region: "auto",
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    endpoint: `https://${id}${r2Host}`,
    credentials: {
      accessKeyId: requiredR2Env("R2_ACCESS_KEY_ID"),
      secretAccessKey: requiredR2Env("R2_SECRET_ACCESS_KEY"),
    },
  });
  return { client, bucketName };
}
