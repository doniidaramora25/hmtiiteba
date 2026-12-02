
"use client";

import { useEffect, useState } from "react";
import {
  PerspectiveGallery,
  type GalleryMember,
} from "@/components/ui/perspective-gallery";

type TeamMember = {
  id: string;
  full_name: string;
  position: string;
  department: string | null;
  photo_url: string | null;
  period: string;
  bio: string | null;
  responsibilities: string | null;
  sort_order: number;
};

type Division = {
  name: string;
  databaseName: string;
  abbreviation: string;
};

const divisions: Division[] = [
  {
    name: "Minat dan Bakat",
    databaseName: "Mikat (Minat dan Bakat)",
    abbreviation: "MIKAT",
  },
  {
    name: "Hubungan Masyarakat",
    databaseName: "Humas (Hubungan Masyarakat)",
    abbreviation: "HUMAS",
  },
  {
    name: "Teknologi Pembelajaran",
    databaseName: "Tekpe (Teknologi Pembelajaran)",
    abbreviation: "TEKPE",
  },
  {
    name: "Kewirausahaan",
    databaseName: "Wirus (Kewirausahaan)",
    abbreviation: "WIRUS",
  },
  {
    name: "Media dan Informasi",
    databaseName: "Medinfo (Media dan Informasi)",
    abbreviation: "MEDINFO",
  },
];

const corePositions = [
  "Ketua",
  "Wakil Ketua",
  "Bendahara 1",
  "Bendahara 2",
  "Sekretaris 1",
  "Sekretaris 2",
];

const positionAliases: Record<string, string[]> = {
  Ketua: ["ketua", "ketua umum", "ketua umum hmti"],
  "Wakil Ketua": ["wakil ketua", "wakil ketua umum hmti"],
  "Bendahara 1": ["bendahara 1"],
  "Bendahara 2": ["bendahara 2"],
  "Sekretaris 1": ["sekretaris 1"],
  "Sekretaris 2": ["sekretaris 2"],
};

export default function OrgChart({
  members,
}: {
  members: TeamMember[];
}) {
  const [activeSection, setActiveSection] = useState("BPH");
  const [selectedMember, setSelectedMember] =
    useState<TeamMember | null>(null);
    useEffect(() => {
      if (!selectedMember) return;

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setSelectedMember(null);
        }
      };

      window.addEventListener("keydown", handleEscape);

      return () => {
        window.removeEventListener("keydown", handleEscape);
      };
    }, [selectedMember]);

  const selectedDivision = divisions.find(
    (division) => division.abbreviation === activeSection
  );

  const coreMembers = corePositions.flatMap((position) =>
  members
    .filter((member) => {
      const actualPosition = member.position
        .trim()
        .toLowerCase();

      const acceptedPositions = positionAliases[position];

      return (
        acceptedPositions.includes(actualPosition) &&
        !member.department
      );
    })
    .sort((a, b) => a.sort_order - b.sort_order)
);

  const divisionMembers = selectedDivision
    ? members
        .filter(
          (member) =>
            member.department?.trim().toLowerCase() ===
              selectedDivision.databaseName.trim().toLowerCase()
        )
        .sort((a, b) => {
          const order = (position: string) => {
            const value = position.trim().toLowerCase();

            if (value === "kepala divisi") return 1;
            if (value === "wakil kepala divisi") return 2;
            if (
              value === "anggota" ||
              value === "anggota divisi"
            ) return 3;

            return 4;
          };

          return (
            order(a.position) - order(b.position) ||
            a.sort_order - b.sort_order
          );
        })
    : [];

  const activeMembers = selectedDivision
    ? divisionMembers
    : coreMembers;

  const galleryItems: GalleryMember[] = activeMembers.map(
    (member) => ({
      id: member.id,
      full_name: member.full_name,
      position: member.position,
      department: member.department,
      photo_url: member.photo_url,
      bio: member.bio,
      responsibilities: member.responsibilities,
    })
  );

  const handleSelectMember = (member: GalleryMember) => {
    const original = members.find(
      (item) => item.id === member.id
    );

    if (original) setSelectedMember(original);
  };

  const menuItems = [
    {
      id: "BPH",
      label: "Badan Pengurus Harian",
      short: "BPH",
    },
    ...divisions.map((division) => ({
      id: division.abbreviation,
      label: division.name,
      short: division.abbreviation,
    })),
  ];

  return (
    <>
      <div className="min-h-[750px] overflow-hidden rounded-2xl border border-white/10 bg-[#091A30] shadow-2xl shadow-black/20">
        <div className="flex min-h-[750px] flex-col md:flex-row">

          {/* SIDEBAR */}
          <aside className="z-20 w-full shrink-0 border-b border-white/10 bg-[#071426] p-4 md:sticky md:top-0 md:h-screen md:w-[220px] md:border-b-0 md:border-r">
            <div className="mb-5 flex items-center gap-3 md:mb-10">
              <div className="flex size-9 items-center justify-center rounded-lg border border-[#D6B56D]/40 bg-[#D6B56D]/10">
                <span className="text-sm font-black text-[#D6B56D]">
                  H
                </span>
              </div>

              <div>
                <p className="text-sm font-bold tracking-wider text-white">
                  HMTI ITEBA
                </p>
                <p className="text-[10px] tracking-wider text-slate-500">
                  ORGANIZATION
                </p>
              </div>
            </div>

            <p className="mb-3 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 md:block">
              Struktur Organisasi
            </p>

            <nav
              aria-label="Navigasi struktur organisasi"
              className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible"
            >
              {menuItems.map((item) => {
                const isActive = activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left transition-all duration-200 md:w-full ${
                      isActive
                        ? "bg-[#D6B56D] text-[#071426] shadow-lg shadow-[#D6B56D]/10"
                        : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span
                      className={`size-1.5 shrink-0 rounded-full ${
                        isActive
                          ? "bg-[#071426]"
                          : "bg-slate-600"
                      }`}
                    />

                    <span className="text-xs font-semibold">
                      {item.short}
                    </span>

                    <span className="hidden text-xs md:inline">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-10 hidden border-t border-white/10 pt-5 md:block">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Periode Kepengurusan
              </p>
              <p className="mt-2 text-sm font-bold text-[#D6B56D]">
                2026 / 2027
              </p>
            </div>
          </aside>

          {/* KONTEN UTAMA */}
          <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
            <div className="mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D6B56D]">
                Himpunan Mahasiswa Teknik Industri
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {selectedDivision
                  ? selectedDivision.name
                  : "Badan Pengurus Harian"}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
                {selectedDivision
                  ? `Kenali jajaran pengurus Divisi ${selectedDivision.name} HMTI ITEBA periode 2026/2027.`
                  : "Kenali jajaran pimpinan dan pengurus inti HMTI ITEBA periode 2026/2027."}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span className="h-1 w-12 rounded-full bg-[#D6B56D]" />
                <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-500">
                  {activeSection}
                </span>
              </div>
            </div>

            {/* INFORMASI JUMLAH PENGURUS */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="text-xs text-slate-400">
                  Total pengurus ditampilkan
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {activeMembers.length}
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Orang
                  </span>
                </p>
              </div>

              <div className="rounded-lg border border-[#D6B56D]/30 px-3 py-2">
                <span className="text-xs font-semibold text-[#D6B56D]">
                  PERIODE 2026/2027
                </span>
              </div>
            </div>

            {/* CAROUSEL */}
            <PerspectiveGallery
              title={
                selectedDivision
                  ? `Pengurus ${selectedDivision.abbreviation}`
                  : "Pengurus Inti HMTI"
              }
              description="Pilih kartu pengurus untuk melihat biodata dan tanggung jawab."
              items={galleryItems}
              onSelect={handleSelectMember}
            />

            {/* INFORMASI TAMBAHAN */}
            <div className="mt-8 rounded-xl border border-[#D6B56D]/20 bg-[#10243D]/50 p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D6B56D]">
                Tentang Struktur
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Struktur kepengurusan HMTI ITEBA merupakan susunan
                organisasi yang menjalankan program kerja dan
                kegiatan himpunan selama periode 2026/2027.
                Pilih menu di sebelah kiri untuk melihat masing-masing
                bagian organisasi.
              </p>
            </div>
          </main>
        </div>
      </div>

      {/* MODAL BIODATA */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedMember(null)}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-profile-title"
            className="relative my-auto w-full max-w-xl rounded-2xl border border-[#D6B56D]/40 bg-[#10243D] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="absolute right-4 top-4 rounded-full border border-white/20 px-3 py-1 text-sm text-slate-300 transition hover:border-[#D6B56D] hover:text-[#D6B56D]"
              aria-label="Tutup profil"
            >
              ✕
            </button>

            <div className="flex flex-col items-center text-center">
              {selectedMember.photo_url ? (
                <img
                  src={selectedMember.photo_url}
                  alt={selectedMember.full_name}
                  className="mb-5 h-32 w-32 rounded-full border-2 border-[#D6B56D] object-cover"
                />
              ) : (
                <div className="mb-5 flex h-32 w-32 items-center justify-center rounded-full border-2 border-[#D6B56D] bg-[#071426] text-4xl font-bold text-[#D6B56D]">
                  {selectedMember.full_name.charAt(0).toUpperCase()}
                </div>
              )}

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6B56D]">
                {selectedMember.position}
              </p>

              <h2
                id="member-profile-title"
                className="mt-2 text-2xl font-bold text-white"
              >
                {selectedMember.full_name}
              </h2>

              {selectedMember.department && (
                <p className="mt-2 text-sm text-slate-400">
                  {selectedMember.department}
                </p>
              )}

              <div className="mt-7 w-full space-y-5 text-left">
                <div>
                  <h3 className="mb-2 text-sm font-bold text-[#D6B56D]">
                    Biodata
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                    {selectedMember.bio || "Biodata belum tersedia."}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-bold text-[#D6B56D]">
                    Tanggung Jawab
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                    {selectedMember.responsibilities ||
                      "Informasi tanggung jawab belum tersedia."}
                  </p>
                </div>

                <p className="border-t border-white/10 pt-4 text-xs text-slate-500">
                  HMTI ITEBA · Periode {selectedMember.period}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
