"use client";

import { usePathname } from "next/navigation";
import { setLocalePreference } from "@/app/actions/locale";

export function LanguageSwitcher({ locale }: { locale: "en" | "fr" }) {
  const pathname = usePathname();

  async function switchLocale(nextLocale: "en" | "fr") {
    if (nextLocale === locale) return;
    const path = pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${nextLocale}`);
    await setLocalePreference(nextLocale);
    window.localStorage.setItem("bujago-locale", nextLocale);
    window.location.assign(path);
  }

  return (
    <div
      className="inline-flex rounded-full border border-neutral-200 bg-white p-1"
      aria-label="Choose language"
    >
      {(["en", "fr"] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => switchLocale(option)}
          className={`min-w-10 rounded-full px-3 py-1.5 text-xs font-black uppercase transition ${
            locale === option
              ? "bg-orange-500 text-white shadow-sm"
              : "text-neutral-500 hover:text-lago-700"
          }`}
          aria-pressed={locale === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
