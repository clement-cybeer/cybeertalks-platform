import { GetObjectCommand, NoSuchKey } from "@aws-sdk/client-s3";
import { z } from "zod";
import { getR2 } from "@/lib/r2";
import { getMemberSession } from "@/lib/supabase/membership";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;
    if (!z.string().uuid().safeParse(userId).success) return new Response(null, { status: 404, headers });
    const session = await getMemberSession();
    if (!session?.allowed) return new Response(null, { status: 404, headers });

    const { client, bucketName } = getR2();
    const object = await client.send(new GetObjectCommand({ Bucket: bucketName, Key: `avatars/${userId}` }));
    if (!object.Body) return new Response(null, { status: 404, headers });

    return new Response(object.Body.transformToWebStream(), {
      headers: { ...headers, "Content-Type": "image/webp" },
    });
  } catch (error) {
    if (error instanceof NoSuchKey) return new Response(null, { status: 404, headers });
    console.error("Could not read member avatar from R2", error instanceof Error ? error.name : error);
    return new Response(null, { status: 503, headers });
  }
}
