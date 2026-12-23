import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      new URL("/admin/login?error=invalid-link", request.url),
    );
  }

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Password recovery confirmation failed:", error.message);

    return NextResponse.redirect(
      new URL("/admin/login?error=invalid-link", request.url),
    );
  }

  return NextResponse.redirect(
    new URL("/admin/reset-password", request.url),
  );
}