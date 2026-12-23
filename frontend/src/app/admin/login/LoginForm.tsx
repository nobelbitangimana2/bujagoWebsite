
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setError("");
    setResetMessage("");

    const form = new FormData(event.currentTarget);

    try {
      const supabase = createSupabaseBrowserClient();

      const { data, error: authError } =
        await supabase.auth.signInWithPassword({
          email: String(form.get("email")).trim(),
          password: String(form.get("password")),
        });

      if (authError) throw new Error(authError.message);
      if (!data.user) throw new Error("Invalid credentials.");

      router.push("/admin");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to sign in.",
      );
      setStatus("error");
    }
  }

  async function sendPasswordReset() {
    setError("");
    setResetMessage("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError("Enter your email address first.");
      return;
    }

    setResetLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        });

      if (resetError) throw resetError;

      setResetMessage(
        "If an account exists for this email, a password recovery link has been sent. Check your inbox.",
      );
    } catch (resetError) {
      setError(
        resetError instanceof Error
          ? resetError.message
          : "Unable to send the recovery email.",
      );
    } finally {
      setResetLoading(false);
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
            Welcome back
          </h1>
        </div>

        <form onSubmit={submit} className="mt-8 grid gap-5">
          <label className="grid gap-2 text-sm font-bold text-neutral-800">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-12 rounded-xl border border-neutral-200 px-4 outline-none focus:border-lago-500 focus:ring-4 focus:ring-lago-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-neutral-800">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={12}
              autoComplete="current-password"
              className="min-h-12 rounded-xl border border-neutral-200 px-4 outline-none focus:border-lago-500 focus:ring-4 focus:ring-lago-100"
            />
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={sendPasswordReset}
              disabled={resetLoading}
              className="text-sm font-bold text-lago-700 hover:underline disabled:opacity-60"
            >
              {resetLoading ? "Sending..." : "Forgot password?"}
            </button>
          </div>

          {status === "error" && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
            >
              {error}
            </p>
          )}

          {error && status !== "error" && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
            >
              {error}
            </p>
          )}

          {resetMessage && (
            <p
              role="status"
              className="rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700"
            >
              {resetMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            className="min-h-12 rounded-full bg-orange-500 px-6 font-black text-white disabled:opacity-60"
          >
            {status === "loading" ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
