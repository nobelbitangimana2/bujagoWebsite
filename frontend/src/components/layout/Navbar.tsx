"use client";

import { useEffect, useMemo, useState } from "react";
import { DownloadButton } from "@/components/ui/DownloadButton";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

type NavbarProps = {
  locale: "en" | "fr";
  labels: { about: string; ride: string; drive: string; safety: string; contact: string; download: string };
  roleNote: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
};

export function Navbar({ locale, labels, roleNote, playStoreUrl, appStoreUrl }: NavbarProps) {
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");

  const links = useMemo(
    () =>
      [
        ["about", labels.about],
        ["ride", labels.ride],
        ["drive", labels.drive],
        ["safety", labels.safety],
        ["contact", labels.contact],
      ] as const,
    [labels.about, labels.ride, labels.drive, labels.safety, labels.contact],
  );

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = links
      .map(([,], index) => document.getElementById(links[index][0]))
      .filter((section): section is HTMLElement => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (mostVisible) setActive(mostVisible.target.id);
      },
      { rootMargin: "-35% 0px -55%", threshold: [0.05, 0.25, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [links]);

  return (
    <>
      <header
        className={`fixed left-1/2 z-50 hidden -translate-x-1/2 items-center rounded-full border border-white/70 bg-white/90 px-3 py-2 shadow-[0_12px_40px_rgba(20,43,59,0.12)] backdrop-blur-xl transition-all duration-500 md:flex ${
          visible
            ? "top-4 w-[min(96%,70rem)] translate-y-0 opacity-100"
            : "pointer-events-none top-0 w-[min(96%,70rem)] -translate-y-8 opacity-0"
        }`}
      >
        <a href={`/${locale}`} className="flex min-w-44 items-center gap-2 px-2 text-lg font-black text-lago-700">
          <span className="grid size-9 place-items-center rounded-xl bg-lago-600 text-sm text-white">B</span>
          BujaGo
        </a>
        <nav className="flex flex-1 justify-center gap-1" aria-label="Primary navigation">
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                active === id ? "bg-lago-50 text-lago-700" : "text-neutral-600 hover:text-lago-700"
              }`}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex min-w-44 items-center justify-end gap-2">
          <LanguageSwitcher locale={locale} />
          <DownloadButton label={labels.download} roleNote={roleNote} playStoreUrl={playStoreUrl} appStoreUrl={appStoreUrl} />
        </div>
      </header>

      <button
        type="button"
        className="fixed right-4 top-4 z-[60] grid size-12 place-items-center rounded-full bg-white shadow-lg md:hidden"
        onClick={() => setMenuOpen((value) => !value)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
      >
        <span className="text-xl">{menuOpen ? "×" : "☰"}</span>
      </button>

      {menuOpen && (
        <div className="fixed inset-0 z-[55] flex flex-col bg-neutral-900 px-6 py-20 text-white md:hidden">
          <nav className="flex flex-1 flex-col justify-center gap-2">
            {links.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/10 py-4 text-3xl font-black"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center justify-between gap-4">
            <LanguageSwitcher locale={locale} />
            <DownloadButton label={labels.download} roleNote={roleNote} playStoreUrl={playStoreUrl} appStoreUrl={appStoreUrl} />
          </div>
        </div>
      )}
    </>
  );
}
