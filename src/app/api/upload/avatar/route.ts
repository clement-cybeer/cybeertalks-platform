import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { getR2 } from "@/lib/r2";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMemberSession } from "@/lib/supabase/membership";

export const runtime = "nodejs";

const maxBytes = 3 * 1024 * 1024;
const formats = new Set(["jpeg", "png", "webp"]);

function failure(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return failure("Inicia sesión para cambiar tu foto.", 401);
    if (!session.allowed) return failure("Necesitas una invitación para cambiar tu foto.", 403);
    if (!request.body || !/^image\/(?:jpeg|png|webp)$/.test(request.headers.get("content-type") ?? "")) {
      return failure("Elige una imagen JPG, PNG o WebP.", 415);
    }
    if (Number(request.headers.get("content-length")) > maxBytes) {
      return failure("La foto debe pesar como máximo 3 MB.", 413);
    }

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let byteCount = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      byteCount += value.byteLength;
      if (byteCount > maxBytes) {
        await reader.cancel();
        return failure("La foto debe pesar como máximo 3 MB.", 413);
      }
      chunks.push(value);
    }

    let avatar: Buffer;
    try {
      const image = sharp(Buffer.concat(chunks, byteCount), { limitInputPixels: 24_000_000 });
      const { format, autoOrient } = await image.metadata();
      if (!format || !formats.has(format) || !autoOrient.width || !autoOrient.height) {
        return failure("Elige una imagen JPG, PNG o WebP válida.", 415);
      }
      avatar = await image.autoOrient().resize(512, 512, { fit: "cover" }).webp({ quality: 84 }).toBuffer();
    } catch {
      return failure("No pudimos leer la imagen. Prueba con otra foto.", 400);
    }

    const { user } = session;
    const { client, bucketName } = getR2();
    await client.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: `avatars/${user.id}`,
      Body: avatar,
      ContentType: "image/webp",
    }));

    const avatarUrl = `/api/avatars/${user.id}?v=${randomUUID()}`;
    const { data, error } = await createAdminClient().from("profiles")
      .update({ avatar_url: avatarUrl }).eq("id", user.id)
      .in("status", ["active", "trial"]).select("id").maybeSingle();
    if (error || !data) return failure("No pudimos guardar la foto en tu perfil.", 503);

    return Response.json({ avatar_url: avatarUrl, message: "Foto actualizada." });
  } catch {
    console.error("Could not upload member avatar");
    return failure("No pudimos subir la foto. Inténtalo de nuevo.", 503);
  }
}
