"use client";

import { FormEvent, useState } from "react";

type ContactLabels = {
  name: string;
  email: string;
  phone: string;
  message: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
};

export function ContactForm({ labels }: { labels: ContactLabels }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      message: form.get("message"),
      website: form.get("website"),
    };

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
      if (!apiUrl) throw new Error("API URL is not configured.");
      const response = await fetch(`${apiUrl}/contact-messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Request failed");
      event.currentTarget.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="grid gap-2 text-sm font-bold text-neutral-800">
        {labels.name}
        <input required name="name" minLength={2} maxLength={100} className="min-h-12 rounded-xl border border-neutral-200 bg-neutral-50 px-4 outline-none transition focus:border-lago-500 focus:ring-4 focus:ring-lago-100" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-neutral-800">
          {labels.email}
          <input required type="email" name="email" maxLength={254} className="min-h-12 rounded-xl border border-neutral-200 bg-neutral-50 px-4 outline-none transition focus:border-lago-500 focus:ring-4 focus:ring-lago-100" />
        </label>
        <label className="grid gap-2 text-sm font-bold text-neutral-800">
          {labels.phone}
          <input name="phone" maxLength={30} className="min-h-12 rounded-xl border border-neutral-200 bg-neutral-50 px-4 outline-none transition focus:border-lago-500 focus:ring-4 focus:ring-lago-100" />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-bold text-neutral-800">
        {labels.message}
        <textarea required name="message" minLength={10} maxLength={2000} rows={5} className="resize-y rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 outline-none transition focus:border-lago-500 focus:ring-4 focus:ring-lago-100" />
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-12 rounded-full bg-orange-500 px-6 font-black text-white shadow-[0_10px_28px_rgba(232,89,12,0.22)] transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
      >
        {status === "sending" ? labels.sending : labels.submit}
      </button>
      {status === "success" && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-800" role="status">{labels.success}</p>}
      {status === "error" && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">{labels.error}</p>}
    </form>
  );
}
