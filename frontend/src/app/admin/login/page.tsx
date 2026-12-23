
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AdminLoginForm from "./LoginForm";

export const instant = false;

export default async function AdminLoginPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Unable to verify the admin profile.");
    }

    if (profile && ["super_admin", "editor"].includes(profile.role)) {
      redirect("/admin");
    }
  }

  return <AdminLoginForm />;
}
