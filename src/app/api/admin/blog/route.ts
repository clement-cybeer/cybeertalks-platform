import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { z } from "zod";
import { coverKeyPattern, coverMaxBytes, coverPrefix, postSchema, postSlug } from "@/lib/blog";
import { readBoundedForm } from "@/lib/bounded-form";
import { hasPostText, sanitizeRichText } from "@/lib/markdown";
import { getR2 } from "@/lib/r2";
import { safeFilename } from "@/lib/resources";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMemberSession } from "@/lib/supabase/membership";

export const runtime = "nodejs";

const versionSchema = z.object({ id: z.string().uuid(), updated_at: z.string().datetime({ offset: true }) });
const imageTypes = new Set(["jpeg", "png", "webp"]);

function reply(message: string, status = 200) {
  return Response.json({ message }, { status });
}

async function deleteCover(url: string | null) {
  if (!url?.startsWith(coverPrefix)) return;
  const key = url.slice(coverPrefix.length);
  if (!coverKeyPattern.test(key)) return;
  try {
    const { client, bucketName } = getR2();
    await client.send(new DeleteObjectCommand({ Bucket: bucketName, Key: `blog/${key}` }));
  } catch {
    console.error("Could not remove unused blog cover");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return reply("Inicia sesión.", 401);
    if (!session.admin || request.headers.get("sec-fetch-site") === "cross-site") {
      return reply("Acceso restringido a administración.", 403);
    }

    const form = await readBoundedForm(request, coverMaxBytes + 256 * 1024).catch(() => undefined);
    if (form === null) return reply("La portada supera el límite de 5 MB.", 413);
    if (!form) return reply("El formulario es inválido.", 400);

    const id = form.get("id");
    const version = id ? versionSchema.safeParse({ id, updated_at: form.get("updated_at") }) : null;
    const fields = postSchema.safeParse({
      title: form.get("title"),
      excerpt: form.get("excerpt"),
      content_markdown: form.get("content_markdown"),
      is_published: form.get("is_published") === "on",
    });
    if (!fields.success || (version && !version.success)) return reply("Revisa el título, el extracto y el contenido.", 400);

    const format = form.get("content_format") ?? "markdown";
    if (format !== "html" && format !== "markdown") return reply("Formato de contenido inválido.", 400);
    const content = format === "html" ? sanitizeRichText(fields.data.content_markdown) : fields.data.content_markdown;
    if (format === "html" && !hasPostText(content)) return reply("Escribe el contenido del artículo.", 400);

    const db = createAdminClient();
    const previous = version?.data
      ? await db.from("posts").select("cover_url").eq("id", version.data.id)
        .eq("updated_at", version.data.updated_at).maybeSingle()
      : null;
    if (previous?.error) return reply("No pudimos consultar el artículo.", 503);
    if (version && !previous?.data) return reply("El artículo cambió. Actualiza la página antes de guardar.", 409);

    const previousCover = previous?.data?.cover_url ?? null;
    let coverUrl = form.get("remove_cover") === "on" ? null : previousCover;
    const file = form.get("cover");
    if (file instanceof File && file.size > 0) {
      if (file.size > coverMaxBytes) return reply("La portada supera el límite de 5 MB.", 413);
      let body: Buffer;
      try {
        const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24_000_000 });
        const { format } = await image.metadata();
        if (!format || !imageTypes.has(format)) return reply("Elige una imagen JPG, PNG o WebP.", 415);
        body = await image.autoOrient().resize({ width: 1600, height: 1000, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 84 }).toBuffer();
      } catch {
        return reply("No pudimos leer la imagen de portada.", 400);
      }
      const filename = safeFilename(file.name.replace(/\.[^.]*$/, ""));
      const key = `${randomUUID()}-${filename}.webp`;
      const { client, bucketName } = getR2();
      await client.send(new PutObjectCommand({ Bucket: bucketName, Key: `blog/${key}`, Body: body, ContentType: "image/webp" }));
      coverUrl = coverPrefix + key;
    }

    const values = { ...fields.data, content_markdown: content, content_format: format, cover_url: coverUrl };
    let saved;
    if (version?.data) {
      saved = await db.from("posts").update(values).eq("id", version.data.id)
        .eq("updated_at", version.data.updated_at).select("id").maybeSingle();
    } else {
      const slug = postSlug(fields.data.title);
      const article = { ...values, author_id: session.user.id };
      saved = await db.from("posts").insert({ ...article, slug }).select("id").single();
      if (saved.error?.code === "23505") {
        saved = await db.from("posts").insert({ ...article, slug: `${slug}-${randomUUID().slice(0, 8)}` }).select("id").single();
      }
    }

    if (saved.error || !saved.data) {
      if (!saved.error && coverUrl !== previousCover) await deleteCover(coverUrl);
      return reply("No pudimos guardar el artículo. Actualiza la página y reintenta.", 409);
    }
    if (coverUrl !== previousCover) await deleteCover(previousCover);
    return reply(version ? "Artículo actualizado." : "Artículo creado.", version ? 200 : 201);
  } catch {
    return reply("No pudimos guardar el artículo.", 503);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getMemberSession();
    if (!session) return reply("Inicia sesión.", 401);
    if (!session.admin || request.headers.get("sec-fetch-site") === "cross-site") {
      return reply("Acceso restringido a administración.", 403);
    }
    const query = new URL(request.url).searchParams;
    const version = versionSchema.safeParse({ id: query.get("id"), updated_at: query.get("updated_at") });
    if (!version.success) return reply("Identificador de artículo inválido.", 400);
    const { data, error } = await createAdminClient().from("posts").delete()
      .eq("id", version.data.id).eq("updated_at", version.data.updated_at).select("cover_url").maybeSingle();
    if (error) return reply("No pudimos eliminar el artículo.", 503);
    if (!data) return reply("El artículo cambió. Actualiza la página antes de eliminarlo.", 409);
    await deleteCover(data.cover_url);
    return reply("Artículo eliminado.");
  } catch {
    return reply("No pudimos eliminar el artículo.", 503);
  }
}
