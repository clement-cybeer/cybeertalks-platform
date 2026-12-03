import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { getR2 } from "@/lib/r2";
import { maxResourceBytes, resourceSchema, safeFilename, secureLink, youtubeId } from "@/lib/resources";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMemberSession } from "@/lib/supabase/membership";

export const runtime = "nodejs";

const uuid = z.string().uuid();
const maxRequestBytes = maxResourceBytes + 64 * 1024;

function reply(message: string, status = 200) {
  return Response.json({ message }, { status });
}

async function parseForm(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > maxRequestBytes) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxRequestBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new Response(Buffer.concat(chunks, size), {
    headers: { "content-type": request.headers.get("content-type") ?? "" },
  }).formData();
}

async function removeFile(key: string | null | undefined) {
  if (!key?.startsWith("resources/")) return;
  try {
    const { client, bucketName } = getR2();
    await client.send(new DeleteObjectCommand({ Bucket: bucketName, Key: key }));
  } catch {
    console.error("Could not remove unused resource object");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return reply("Inicia sesión.", 401);
    if (!session.admin) return reply("Acceso restringido a administración.", 403);
    if (request.headers.get("sec-fetch-site") === "cross-site") return reply("Origen no permitido.", 403);
    const form = await parseForm(request).catch(() => undefined);
    if (form === null) return reply("El archivo supera el límite de 10 MB.", 413);
    if (!form) return reply("El formulario es inválido.", 400);

    const id = form.get("id") || null;
    const expected = uuid.nullable().safeParse(id);
    const result = resourceSchema.safeParse({
      title: form.get("title"),
      description: form.get("description"),
      category: form.get("category"),
      type: form.get("type"),
      external_url: form.get("external_url") ?? "",
      is_published: form.get("is_published") === "on",
    });
    if (!result.success || !expected.success) return reply("Revisa los campos y el enlace del recurso.", 400);

    const db = createAdminClient();
    const previous = expected.data
      ? await db.from("resources").select("file_key").eq("id", expected.data).maybeSingle()
      : null;
    if (previous?.error) return reply("No pudimos consultar el recurso.", 503);
    if (expected.data && !previous?.data) return reply("El recurso ya no existe.", 404);

    const fields = result.data;
    const file = form.get("file");
    let fileKey: string | null = null;
    if (fields.type === "file") {
      fileKey = previous?.data?.file_key ?? null;
      if (file instanceof File && file.size > 0) {
        if (file.size > maxResourceBytes) return reply("El archivo supera el límite de 10 MB.", 413);
        fileKey = `resources/${randomUUID()}-${safeFilename(file.name)}`;
        const { client, bucketName } = getR2();
        await client.send(new PutObjectCommand({
          Bucket: bucketName,
          Key: fileKey,
          Body: Buffer.from(await file.arrayBuffer()),
          ContentType: "application/octet-stream",
        }));
      }
      if (!fileKey) return reply("Selecciona un archivo para este recurso.", 400);
    }

    const values = {
      ...fields,
      file_key: fileKey,
      external_url: fields.type === "file" ? null : fields.type === "video"
        ? `https://www.youtube.com/watch?v=${youtubeId(fields.external_url)}`
        : secureLink(fields.external_url),
    };
    const previousKey = previous?.data?.file_key;
    const update = db.from("resources").update(values).eq("id", expected.data ?? "");
    const { data, error } = expected.data
      ? await (previousKey ? update.eq("file_key", previousKey) : update.is("file_key", null)).select("id").maybeSingle()
      : await db.from("resources").insert({ ...values, created_by: session.user.id }).select("id").single();
    if (error || !data) {
      if (!error && fileKey !== previous?.data?.file_key) await removeFile(fileKey);
      return reply("No pudimos guardar el recurso. Actualiza la página y reintenta.", 409);
    }

    if (previous?.data?.file_key !== fileKey) await removeFile(previous?.data?.file_key);
    return reply(expected.data ? "Recurso actualizado." : "Recurso creado.", expected.data ? 200 : 201);
  } catch {
    return reply("No pudimos guardar el recurso.", 503);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return reply("Inicia sesión.", 401);
    if (!session.admin) return reply("Acceso restringido a administración.", 403);
    const id = uuid.safeParse(new URL(request.url).searchParams.get("id"));
    if (!id.success) return reply("Identificador de recurso inválido.", 400);
    const { data, error } = await createAdminClient().from("resources")
      .delete().eq("id", id.data).select("file_key").maybeSingle();
    if (error) return reply("No pudimos eliminar el recurso.", 503);
    if (!data) return reply("El recurso ya no existe.", 404);
    await removeFile(data.file_key);
    return reply("Recurso eliminado.");
  } catch {
    return reply("No pudimos eliminar el recurso.", 503);
  }
}
