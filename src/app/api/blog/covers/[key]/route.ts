import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { coverKeyPattern, coverPrefix } from "@/lib/blog";
import { getR2 } from "@/lib/r2";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMemberSession } from "@/lib/supabase/membership";
import { createClient } from "@/lib/supabase/server";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await params;
    if (!coverKeyPattern.test(key)) return new Response(null, { status: 404, headers });
    const supabase = await createClient();
    if (!supabase) return new Response(null, { status: 404, headers });

    const coverUrl = coverPrefix + key;
    const { data, error } = await supabase.from("posts").select("id")
      .eq("cover_url", coverUrl).eq("is_published", true).maybeSingle();
    if (error) return new Response(null, { status: 503, headers });
    if (!data) {
      const session = await getMemberSession();
      if (!session?.admin) return new Response(null, { status: 404, headers });
      const { data: draft, error: draftError } = await createAdminClient().from("posts").select("id")
        .eq("cover_url", coverUrl).maybeSingle();
      if (draftError) return new Response(null, { status: 503, headers });
      if (!draft) return new Response(null, { status: 404, headers });
    }

    const { client, bucketName } = getR2();
    const url = await getSignedUrl(client, new GetObjectCommand({
      Bucket: bucketName, Key: `blog/${key}`, ResponseContentType: "image/webp", ResponseCacheControl: "private, no-store",
    }), { expiresIn: 60 });
    return new Response(null, { status: 307, headers: { ...headers, Location: url } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
