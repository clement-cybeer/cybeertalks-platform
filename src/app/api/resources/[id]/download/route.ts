import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { getR2 } from "@/lib/r2";
import { safeFilename } from "@/lib/resources";
import { getMemberSession } from "@/lib/supabase/membership";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getMemberSession();
    if (!session) return new Response(null, { status: 401, headers });
    if (!session.allowed) return new Response(null, { status: 403, headers });
    const { id } = await params;
    if (!z.string().uuid().safeParse(id).success) return new Response(null, { status: 404, headers });
    const { data, error } = await session.supabase.from("resources").select("file_key")
      .eq("id", id).eq("is_published", true).eq("type", "file").maybeSingle();
    if (error) return new Response(null, { status: 503, headers });
    if (!data?.file_key?.startsWith("resources/")) return new Response(null, { status: 404, headers });

    const { client, bucketName } = getR2();
    const filename = safeFilename(data.file_key.slice("resources/".length + 37));
    const url = await getSignedUrl(client, new GetObjectCommand({
      Bucket: bucketName,
      Key: data.file_key,
      ResponseContentType: "application/octet-stream",
      ResponseContentDisposition: `attachment; filename="${filename}"`,
      ResponseCacheControl: "private, no-store",
    }), { expiresIn: 60 });

    return new Response(null, { status: 307, headers: { ...headers, Location: url } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
