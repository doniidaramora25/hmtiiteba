
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !["admin", "editor"].includes(profile.role)
  ) {
    throw new Error("Akses ditolak.");
  }

  return { supabase, user };
}

function safeFileName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

async function uploadImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File,
  folder: string
) {
  if (!file || file.size === 0) return null;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran setiap gambar maksimal 5 MB.");
  }

  const path = `${folder}/${crypto.randomUUID()}-${safeFileName(file.name)}`;

  const { error } = await supabase.storage
    .from("hmti-media")
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw new Error(`Upload gambar gagal: ${error.message}`);

  return supabase.storage.from("hmti-media").getPublicUrl(path).data.publicUrl;
}

export async function createArticle(formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const category = String(formData.get("category") || "Kabar HMTI").trim();
  const body = String(formData.get("body") || "").trim();

  if (!title || !excerpt || !body) {
    throw new Error("Judul, ringkasan, dan isi wajib diisi.");
  }

  const cover = formData.get("cover");
  const files = formData
    .getAll("gallery")
    .filter(
      (item): item is File =>
        item instanceof File && item.size > 0
    );

  if (files.length > 12) {
    throw new Error("Maksimal 12 foto dokumentasi per artikel.");
  }

  // Validasi seluruh foto sebelum proses upload.
  for (const file of [
    ...(cover instanceof File && cover.size > 0 ? [cover] : []),
    ...files,
  ]) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Format gambar harus JPG, PNG, atau WebP.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Ukuran setiap gambar maksimal 5 MB.");
    }
  }

  const captions = String(formData.get("captions") || "")
    .split("\n")
    .map((caption) => caption.trim());

  const articleId = crypto.randomUUID();
  const uploadedPaths: string[] = [];

  try {
    let coverUrl: string | null = null;

    if (cover instanceof File && cover.size > 0) {
      const path = `articles/${articleId}/cover/${crypto.randomUUID()}-${safeFileName(cover.name)}`;

      const { error } = await supabase.storage
        .from("hmti-media")
        .upload(path, cover, {
          contentType: cover.type,
          upsert: false,
        });

      if (error) throw new Error(`Upload sampul gagal: ${error.message}`);

      uploadedPaths.push(path);
      coverUrl = supabase.storage.from("hmti-media").getPublicUrl(path).data.publicUrl;
    }

    const { error: articleError } = await supabase
      .from("articles")
      .insert({
        id: articleId,
        title,
        excerpt,
        category,
        body,
        cover_url: coverUrl,
        author_id: user.id,
        published: false,
      });

    if (articleError) throw new Error(articleError.message);

    const images = [];

    for (const [index, file] of files.entries()) {
      const path = `articles/${articleId}/gallery/${crypto.randomUUID()}-${safeFileName(file.name)}`;

      const { error } = await supabase.storage
        .from("hmti-media")
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) throw new Error(`Upload dokumentasi gagal: ${error.message}`);

      uploadedPaths.push(path);

      const imageUrl = supabase.storage
        .from("hmti-media")
        .getPublicUrl(path).data.publicUrl;

      images.push({
        article_id: articleId,
        image_url: imageUrl,
        caption: captions[index] || null,
        sort_order: index,
      });
    }

    if (images.length > 0) {
      const { error } = await supabase
        .from("article_images")
        .insert(images);

      if (error) throw new Error(`Dokumentasi gagal disimpan: ${error.message}`);
    }
  } catch (error) {
    // Hapus file yang sempat diupload jika proses gagal.
    if (uploadedPaths.length > 0) {
      await supabase.storage
        .from("hmti-media")
        .remove(uploadedPaths);
    }

    // Hapus artikel draft jika sudah sempat dibuat.
    await supabase
      .from("articles")
      .delete()
      .eq("id", articleId);

    throw error;
  }

  revalidatePath("/");
  revalidatePath("/admin");

  redirect("/admin?success=Artikel%20dan%20dokumentasi%20tersimpan%20sebagai%20draft");
}

export async function publishArticle(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") || "").trim();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new Error("ID artikel tidak valid.");
  }

  const { data, error } = await supabase
    .from("articles")
    .update({
      published: true,
      published_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Artikel tidak ditemukan atau tidak dapat diterbitkan.");

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/artikel/${id}`);
}

export async function deleteArticle(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") || "").trim();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new Error("ID artikel tidak valid.");
  }

  const { data, error } = await supabase
    .from("articles")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Artikel tidak ditemukan atau tidak dapat dihapus.");

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) throw new Error("Gagal keluar dari akun.");

  redirect("/admin/login");
}
