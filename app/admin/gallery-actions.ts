"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireStaff() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["admin", "editor"].includes(profile.role)) {
    throw new Error("Akses ditolak.");
  }

  return supabase;
}

function cleanFileName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function isValidUUID(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

async function uploadGalleryPhoto(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File
) {
  if (!file || file.size === 0) return null;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Foto harus JPG, PNG, atau WebP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const path = `gallery/${crypto.randomUUID()}-${cleanFileName(file.name)}`;

  const { error } = await supabase.storage
    .from("hmti-media")
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload foto gagal: ${error.message}`);
  }

  return supabase.storage
    .from("hmti-media")
    .getPublicUrl(path).data.publicUrl;
}

function readGalleryFields(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const eventDate = String(formData.get("event_date") || "").trim();
  const driveUrl = String(formData.get("drive_url") || "").trim();

  if (!title) {
    throw new Error("Judul dokumentasi wajib diisi.");
  }

  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    throw new Error("Tanggal kegiatan wajib diisi dengan benar.");
  }

  if (description.length > 2000) {
    throw new Error("Deskripsi maksimal 2.000 karakter.");
  }

  if (driveUrl) {
    try {
      const url = new URL(driveUrl);

      if (
        url.protocol !== "https:" ||
        !["drive.google.com", "docs.google.com"].includes(url.hostname)
      ) {
        throw new Error();
      }
    } catch {
      throw new Error("Masukkan URL Google Drive yang valid.");
    }
  }

  return {
    title,
    description: description || null,
    event_date: eventDate,
    drive_url: driveUrl || null,
    published: formData.get("published") === "on",
  };
}

export async function createGalleryItem(formData: FormData) {
  const supabase = await requireStaff();
  const fields = readGalleryFields(formData);

  const file = formData.get("photo");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Foto dokumentasi wajib diunggah.");
  }

  const imageUrl = await uploadGalleryPhoto(supabase, file);

  if (!imageUrl) {
    throw new Error("Foto dokumentasi gagal diunggah.");
  }

  const { error } = await supabase
    .from("gallery_items")
    .insert({
      ...fields,
      image_url: imageUrl,
    });

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");

  redirect("/admin?success=Dokumentasi%20berhasil%20ditambahkan#galeri-admin");
}

export async function updateGalleryItem(formData: FormData) {
  const supabase = await requireStaff();

  const id = String(formData.get("id") || "");

  if (!isValidUUID(id)) {
    throw new Error("ID dokumentasi tidak valid.");
  }

  const fields = readGalleryFields(formData);
  const file = formData.get("photo");

  let updateData: Record<string, unknown> = { ...fields };

  if (file instanceof File && file.size > 0) {
    const imageUrl = await uploadGalleryPhoto(supabase, file);

    if (imageUrl) {
      updateData.image_url = imageUrl;
    }
  }

  const { error } = await supabase
    .from("gallery_items")
    .update(updateData)
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");

  redirect("/admin?success=Dokumentasi%20berhasil%20diperbarui#galeri-admin");
}

export async function deleteGalleryItem(formData: FormData) {
  const supabase = await requireStaff();

  const id = String(formData.get("id") || "");

  if (!isValidUUID(id)) {
    throw new Error("ID dokumentasi tidak valid.");
  }

  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");

  redirect("/admin?success=Dokumentasi%20berhasil%20dihapus#galeri-admin");
}
