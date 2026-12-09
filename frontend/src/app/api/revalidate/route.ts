import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-revalidate-secret");
  if (
    !process.env.REVALIDATE_SECRET ||
    secret !== process.env.REVALIDATE_SECRET
  ) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { tags?: string[] }
    | null;
  const tags =
    Array.isArray(body?.tags) && body.tags.length > 0
      ? body.tags
      : ["bujago-public"];

  for (const tag of tags) revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: true });
}
