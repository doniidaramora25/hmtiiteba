
import { createClient } from "@/lib/supabase/server";
import OrgChart from "./OrgChart";

export const revalidate = 0;

export default async function KepengurusanPage() {
  const supabase = await createClient();

  const { data: teamMembers, error } = await supabase
    .from("team_members")
    .select(
      "id, full_name, position, department, photo_url, period, bio, responsibilities, sort_order"
    )
    .eq("published", true)
    .eq("period", "2026/2027")
    .order("sort_order", { ascending: true })
    .order("full_name", { ascending: true });

  if (error) {
    console.error("Gagal mengambil data pengurus:", error.message);
  }
  
  return (
    <main className="min-h-screen bg-[#071426] text-white">
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-[#D6B56D]">
            HMTI ITEBA
          </p>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Struktur Kepengurusan
          </h1>

          <p className="mt-4 text-base text-slate-300">
            Himpunan Mahasiswa Teknik Industri
          </p>

          <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#D6B56D]" />

          <p className="mt-5 text-sm font-medium tracking-widest text-[#D6B56D]">
            PERIODE 2026/2027
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-6 text-center text-red-200">
            Data kepengurusan gagal dimuat. Silakan coba beberapa saat lagi.
          </div>
        ) : (
          <OrgChart members={teamMembers ?? []} />
        )}
      </section>
    </main>
  );
}
