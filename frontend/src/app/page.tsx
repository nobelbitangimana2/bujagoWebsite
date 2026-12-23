import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { routing, type SiteLocale } from "@/i18n/routing";

export const instant = false;

function isSiteLocale(value: string | undefined): value is SiteLocale {
  return value === "fr" || value === "en";
}

function negotiateLocale(acceptLanguage: string | null): SiteLocale {
  const preferences = (acceptLanguage ?? "")
    .split(",")
    .map((entry, index) => {
      const [locale, ...parameters] = entry.trim().split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      const quality = qualityParameter
        ? Number(qualityParameter.trim().slice(2))
        : 1;

      return { locale: locale.toLowerCase(), quality, index };
    })
    .filter(
      (preference) =>
        Number.isFinite(preference.quality) && preference.quality > 0,
    )
    .sort(
      (first, second) =>
        second.quality - first.quality || first.index - second.index,
    );

  for (const preference of preferences) {
    const locale = routing.locales.find(
      (supportedLocale) =>
        preference.locale === supportedLocale ||
        preference.locale.startsWith(`${supportedLocale}-`),
    );
    if (locale) return locale;
  }

  return routing.defaultLocale;
}

export default async function Home() {
  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ]);
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;

  if (isSiteLocale(cookieLocale)) {
    redirect(`/${cookieLocale}`);
  }

  redirect(`/${negotiateLocale(requestHeaders.get("accept-language"))}`);
}
