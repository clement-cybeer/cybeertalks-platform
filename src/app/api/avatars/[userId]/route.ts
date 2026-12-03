import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { getR2 } from "@/lib/r2";
import { getMemberSession } from "@/lib/supabase/membership";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const session = await getMemberSession();
    if (!session?.allowed) return new Response(null, { status: 404, headers });

    const { userId } = await params;
    if (!z.string().uuid().safeParse(userId).success) return new Response(null, { status: 404, headers });

    const { client, bucketName } = getR2();
    const url = await getSignedUrl(client, new GetObjectCommand({
      Bucket: bucketName,
      Key: `avatars/${userId}`,
      ResponseCacheControl: "private, no-store",
    }), { expiresIn: 60 });

    return new Response(null, { status: 307, headers: { ...headers, Location: url } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
