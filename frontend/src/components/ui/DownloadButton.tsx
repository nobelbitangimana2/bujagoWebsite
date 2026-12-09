"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

type DownloadButtonProps = {
  label: string;
  roleNote: string;
  variant?: "primary" | "secondary";
  playStoreUrl?: string;
  appStoreUrl?: string;
};

export function DownloadButton({
  label,
  roleNote,
  variant = "primary",
  playStoreUrl = "https://play.google.com/store",
  appStoreUrl = "https://www.apple.com/app-store/",
}: DownloadButtonProps) {
  const [open, setOpen] = useState(false);
  const [smartLink, setSmartLink] = useState("/download");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleDownload() {
    const ua = navigator.userAgent || navigator.platform;
    if (/android/i.test(ua)) {
      window.location.assign(playStoreUrl);
      return;
    }
    if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      window.location.assign(appStoreUrl);
      return;
    }
    setSmartLink(`${window.location.origin}/download`);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleDownload}
        className={
          variant === "primary"
            ? "inline-flex min-h-12 items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-sm font-black text-white shadow-[0_10px_28px_rgba(232,89,12,0.28)] transition hover:-translate-y-0.5 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200"
            : "inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-black text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/30"
        }
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-neutral-900/70 p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="relative w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              aria-label="Close"
            >
              ×
            </button>
            <h2 id="download-title" className="pr-10 text-xl font-black text-neutral-900">
              Scan with your phone
            </h2>
            <p className="mt-2 text-sm text-neutral-600">to download BujaGo</p>
            <div className="mx-auto mt-5 w-fit rounded-2xl border border-neutral-200 p-4">
              <QRCodeSVG value={smartLink} size={180} level="M" />
            </div>
            <div className="mt-5 flex gap-3">
              <a className="flex-1 rounded-xl bg-neutral-900 px-3 py-3 text-xs font-bold text-white" href={playStoreUrl} target="_blank" rel="noreferrer">
                Google Play
              </a>
              <a className="flex-1 rounded-xl bg-lago-700 px-3 py-3 text-xs font-bold text-white" href={appStoreUrl} target="_blank" rel="noreferrer">
                App Store
              </a>
            </div>
            <p className="mt-4 text-xs leading-5 text-neutral-500">{roleNote}</p>
          </div>
        </div>
      )}
    </>
  );
}
