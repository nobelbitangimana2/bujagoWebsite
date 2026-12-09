import { NextRequest, NextResponse } from "next/server";
const FALLBACK_PLAY_STORE = "https://play.google.com/store";
const FALLBACK_APP_STORE = "https://www.apple.com/app-store/";

export async function GET(request: NextRequest) {
  let playStoreUrl = FALLBACK_PLAY_STORE;
  let appStoreUrl = FALLBACK_APP_STORE;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/app-links`, {
        next: { revalidate: 60, tags: ["bujago-public"] },
      });
      if (response.ok) {
        const data = (await response.json()) as {
          links: { play_store_url: string; app_store_url: string } | null;
        };
        if (data.links?.play_store_url) {
          playStoreUrl = data.links.play_store_url;
        }
        if (data.links?.app_store_url) {
          appStoreUrl = data.links.app_store_url;
        }
      }
    } catch (error) {
      console.error("Download settings lookup failed:", error);
    }
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (/android/i.test(ua)) {
    return NextResponse.redirect(playStoreUrl, 302);
  }
  if (/iPad|iPhone|iPod/i.test(ua)) {
    return NextResponse.redirect(appStoreUrl, 302);
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    new URL(request.url).origin;
  return NextResponse.redirect(`${siteUrl}/fr`, 302);
}
