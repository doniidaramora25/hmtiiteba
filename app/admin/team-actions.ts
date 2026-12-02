"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireStaff() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || !["admin", "editor"].includes(profile.role)) throw new Error("Akses ditolak.");
  return supabase;
}
function cleanFileName(name: string) {
  return name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").toLowerCase();
}
async function uploadPhoto(supabase: Awaited<ReturnType<typeof createClient>>, file: File) {
  if (!file || file.size === 0) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Foto harus JPG, PNG, atau WebP.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Ukuran foto maksimal 5 MB.");
  const path = `team/${crypto.randomUUID()}-${cleanFileName(file.name)}`;
  const { error } = await supabase.storage.from("hmti-media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Upload foto gagal: ${error.message}`);
  return supabase.storage.from("hmti-media").getPublicUrl(path).data.publicUrl;
}
function readFields(formData: FormData) {
  const sortOrder = Number(formData.get("sort_order") || 0);

  return {
    full_name: String(formData.get("full_name") || "").trim(),
    position: String(formData.get("position") || "").trim(),
    department: String(formData.get("department") || "").trim() || null,
    period: String(formData.get("period") || "2026/2027").trim(),
    bio: String(formData.get("bio") || "").trim() || null,
    responsibilities: 
      String(formData.get("responsibilities") || "").trim() || null,
    sort_order: Number.isFinite(sortOrder)
      ? Math.max(0, Math.floor(sortOrder))
      : 0,
    published: formData.get("published") === "on",
  };
}

function isValidUUID(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export async function createTeamMember(formData: FormData) {
  const supabase = await requireStaff();
  const fields = readFields(formData);
  if (!fields.full_name || !fields.position || !fields.period) throw new Error("Nama, jabatan, dan periode wajib diisi.");
  const file = formData.get("photo");
  const photoUrl = file instanceof File ? await uploadPhoto(supabase, file) : null;
  const { error } = await supabase.from("team_members").insert({ ...fields, photo_url: photoUrl });
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/admin");
  redirect("/admin?success=Data%20pengurus%20berhasil%20ditambahkan#pengurus");
}
export async function updateTeamMember(formData: FormData) {
  const supabase = await requireStaff();
  const id = String(formData.get("id") || "");

if (!isValidUUID(id)) {
  throw new Error("ID pengurus tidak valid.");
}

const fields = readFields(formData);
  if (!id || !fields.full_name || !fields.position || !fields.period) throw new Error("Data pengurus belum lengkap.");
  const file = formData.get("photo");
  const photoUrl = file instanceof File ? await uploadPhoto(supabase, file) : null;
  const update = photoUrl ? { ...fields, photo_url: photoUrl } : fields;
  const { error } = await supabase.from("team_members").update(update).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/admin");
  redirect("/admin?success=Data%20pengurus%20berhasil%20diperbarui#pengurus");
}
export async function deleteTeamMember(formData: FormData) {
  const supabase = await requireStaff();
  const id = String(formData.get("id") || "");

if (!isValidUUID(id)) {
  throw new Error("ID pengurus tidak valid.");
}
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/admin");
  redirect("/admin?success=Data%20pengurus%20berhasil%20dihapus#pengurus");
}
