import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { SiteLocale } from "@/i18n/routing";

type PublicSettings = {
  playStoreUrl: string;
  appStoreUrl: string;
  contact: {
    phone_numbers: string[];
    emails: string[];
    address_en: string;
    address_fr: string;
    whatsapp: string;
    working_hours_en: Record<string, string>;
    working_hours_fr: Record<string, string>;
    map_embed_url: string;
  } | null;
  stats: Array<{ label_en: string; label_fr: string; value: number }>;
  socials: Array<{ platform: string; url: string }>;
};

export type PublicContent = {
  content: Record<string, unknown>;
  faq: Array<{
    id: string;
    question_en: string;
    question_fr: string;
    answer_en: string;
    answer_fr: string;
  }>;
  settings: PublicSettings;
  media: Array<{
    id: string;
    imagekit_file_id: string;
    url: string;
    file_path: string;
    name: string;
    alt_en: string;
    alt_fr: string;
    usage: string;
  }>;
};

async function fetchPublic<T>(path: string, locale: SiteLocale): Promise<T | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}${path}`, {
      next: {
        revalidate: 60,
        tags: ["bujago-public", `bujago-public-${locale}`],
      },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch (error) {
    console.error("Backend public content lookup failed:", error);
    return null;
  }
}

export async function getPublishedContent(
  locale: SiteLocale,
): Promise<PublicContent | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
  cacheTag("bujago-public");
  cacheTag(`bujago-public-${locale}`);

  const [contentData, faqData, statsData, contactData, socialData, appData, mediaData] =
    await Promise.all([
      fetchPublic<{ content: Record<string, unknown> }>(
        `/content?lang=${locale}`,
        locale,
      ),
      fetchPublic<{ items: PublicContent["faq"] }>("/faq", locale),
      fetchPublic<{
        stats: Array<{ label_en: string; label_fr: string; value: number }>;
      }>("/stats", locale),
      fetchPublic<{ contact: PublicSettings["contact"] }>("/contact-info", locale),
      fetchPublic<{ links: Array<{ platform: string; url: string }> }>(
        "/social-links",
        locale,
      ),
      fetchPublic<{
        links: { play_store_url: string; app_store_url: string } | null;
      }>("/app-links", locale),
      fetchPublic<{
        resources?: PublicContent["media"];
        media?: PublicContent["media"];
      }>("/media", locale),
    ]);

  if (
    !contentData ||
    !faqData ||
    !statsData ||
    !contactData ||
    !socialData ||
    !appData ||
    !mediaData
  ) {
    return null;
  }

  const appLinks = appData.links;
  return {
    content: contentData.content,
    faq: faqData.items ?? [],
    settings: {
      playStoreUrl:
        appLinks?.play_store_url ?? "https://play.google.com/store",
      appStoreUrl:
        appLinks?.app_store_url ?? "https://www.apple.com/app-store/",
      contact: contactData.contact,
      stats: statsData.stats ?? [],
      socials: socialData.links ?? [],
    },
    media: mediaData.resources ?? mediaData.media ?? [],
  };
}
