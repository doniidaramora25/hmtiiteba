
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect("/admin/login?error=Email%20dan%20password%20wajib%20diisi");
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect("/admin/login?error=Email%20atau%20password%20tidak%20valid");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !["admin", "editor"].includes(profile.role)
  ) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=Akun%20tidak%20memiliki%20akses%20pengurus");
  }

  redirect("/admin");
}
