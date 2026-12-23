
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordForm() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  useEffect(() => {
    let active = true;

    async function verifyRecoveryLink() {
      try {
        const supabase = createSupabaseBrowserClient();
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");

        // Exchange the one-time recovery code for a Supabase session.
        if (code) {
          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) throw exchangeError;

          // Remove the one-time code from the visible URL.
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          );
        }

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
          throw new Error(
            "This password recovery link is invalid or has expired. Please request a new one.",
          );
        }

        if (active) setReady(true);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify the recovery link.",
          );
        }
      }
    }

    verifyRecoveryLink();

    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmation") || "");

    if (password.length < 12) {
      setError("Your password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setStatus("loading");

    try {
      const supabase = createSupabaseBrowserClient();

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      // End the recovery session so the user signs in with the new password.
      await supabase.auth.signOut();

      setStatus("success");
      router.replace("/admin/login?password=updated");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your password.",
      );
      setStatus("idle");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-neutral-900 px-5 py-12">
      <section className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl sm:p-9">
        <Link
          href="/fr"
          className="flex items-center gap-2 text-xl font-black text-lago-700"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-lago-600 text-sm text-white">
            B
          </span>
          BujaGo
        </Link>

        <div className="mt-9">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-600">
            Administration
          </p>
          <h1 className="mt-3 text-3xl font-black text-neutral-900">
            Create a new password
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            Choose a new password for your administrator account.
          </p>
        </div>

        {!ready && !error && (
          <p className="mt-8 text-sm text-neutral-600">
            Verifying your recovery link...
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
          >
            {error}
          </div>
        )}

        {ready && status !== "success" && (
          <form onSubmit={submit} className="mt-8 grid gap-5">
            <label className="grid gap-2 text-sm font-bold text-neutral-800">
              New password
              <input
                name="password"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                className="min-h-12 rounded-xl border border-neutral-200 px-4 outline-none focus:border-lago-500 focus:ring-4 focus:ring-lago-100"
              />
            </label>

            <label className="grid gap-2 text-sm font-bold text-neutral-800">
              Confirm new password
              <input
                name="confirmation"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                className="min-h-12 rounded-xl border border-neutral-200 px-4 outline-none focus:border-lago-500 focus:ring-4 focus:ring-lago-100"
              />
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="min-h-12 rounded-full bg-orange-500 px-6 font-black text-white disabled:opacity-60"
            >
              {status === "loading" ? "Updating..." : "Update password"}
            </button>
          </form>
        )}

        <p className="mt-7 text-sm text-neutral-500">
          <Link
            href="/admin/login"
            className="font-bold text-lago-700 hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
