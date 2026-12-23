"use server";

import { cookies } from "next/headers";

export async function setLocalePreference(locale: "en" | "fr") {
  if (locale !== "en" && locale !== "fr") {
    throw new Error("Unsupported locale.");
  }

  const cookieStore = await cookies();
  cookieStore.set("NEXT_LOCALE", locale, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
