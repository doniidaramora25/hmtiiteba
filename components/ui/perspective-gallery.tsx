
"use client";

import { useEffect, useRef, useState } from "react";

export type GalleryMember = {
  id: string;
  full_name: string;
  position: string;
  department: string | null;
  photo_url: string | null;
  bio?: string | null;
  responsibilities?: string | null;
};

type PerspectiveGalleryProps = {
  title: string;
  description?: string;
  items: GalleryMember[];
  onSelect?: (member: GalleryMember) => void;
};

export function PerspectiveGallery({
  title,
  description = "Pilih kartu pengurus untuk melihat profil lengkap.",
  items,
  onSelect,
}: PerspectiveGalleryProps) {
  const [active, setActive] = useState(
    Math.floor(items.length / 2)
  );

  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (items.length === 0) return;

    setActive((current) =>
      Math.min(current, items.length - 1)
    );
  }, [items.length]);

  useEffect(() => {
    target.current = active;
  }, [active]);

  useEffect(() => {
    if (items.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;

    const animate = () => {
      pos.current +=
        (target.current - pos.current) *
        (reduceMotion ? 1 : 0.12);

      const width = Math.min(
        280,
        (stage.current?.clientWidth ?? 800) * 0.46
      );

      cards.current.forEach((element, index) => {
        if (!element) return;

        const distance = index - pos.current;
        const amount = Math.min(
          Math.abs(distance),
          3
        );

        element.style.transform = `
          translateX(${distance * width * 0.74}px)
          rotateY(
            ${
              Math.max(-1, Math.min(1, -distance)) *
              Math.min(amount, 1.4) *
              38
            }deg
          )
          scale(${1 - amount * 0.04})
        `;

        element.style.opacity = String(
          1 - Math.min(amount / 3.4, 0.85)
        );

        element.style.zIndex = String(
            1000 - Math.round(Math.abs(distance) * 100)
        );

        // Semua karti tetap interaftif
        element.style.pointerEvents = "auto";
      });
      
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(raf);
  }, [items.length]);

  const clamp = (value: number) =>
    Math.max(0, Math.min(items.length - 1, value));

  const selectMember = (index: number) => {
    setActive(index);

    if (onSelect) {
      onSelect(items[index]);
    }
  };

  if (items.length === 0) {
    return (
      <section className="py-12 text-center">
        <p className="text-sm text-slate-400">
          Belum ada data pengurus yang dipublikasikan.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          setActive((current) => clamp(current + 1));
        }

        if (event.key === "ArrowLeft") {
          setActive((current) => clamp(current - 1));
        }

        if (event.key === "Enter") {
          selectMember(active);
        }
      }}
      className="relative flex min-h-[570px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-[#091A30] px-4 py-12 text-white outline-none focus-visible:ring-2 focus-visible:ring-[#D6B56D]"
    >
      <div className="relative z-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {title}
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          {description}
        </p>

        <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-[#D6B56D]" />
      </div>

      <div
        ref={stage}    
        className="relative isolate mt-10 h-[300px] w-full max-w-5xl [perspective:1400px]"
      >
        {items.map((member, index) => (
          <div
            key={member.id}
            ref={(element) => {
              cards.current[index] = element;
            }}
            className="absolute left-1/2 top-0 h-full w-[min(15rem,65vw)] -ml-[min(7.5rem,32.5vw)] will-change-transform"
          >
            <button
                type="button"
                data-gallery-index={index}
                onPointerDown={() => console.log("KARTU TERKENA POINTER:", member.full_name)}
                aria-label={`${member.full_name}, ${member.position}`}
                aria-current={index === active}
                onClick={() => selectMember(index)}
              className="group relative block size-full overflow-hidden rounded-3xl border border-[#D6B56D]/30 bg-[#102943] text-left shadow-2xl shadow-black/40 outline-none transition-colors hover:border-[#D6B56D] focus-visible:ring-2 focus-visible:ring-[#D6B56D]"
            >
              {member.photo_url ? (
                <img
                  src={member.photo_url}
                  alt={member.full_name}
                  className="absolute inset-0 size-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#173958] via-[#102943] to-[#071426]">
                  <span className="text-7xl font-bold text-[#D6B56D]/70">
                    {member.full_name
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6B56D]">
                  {member.position}
                </p>

                <h3 className="text-xl font-bold leading-tight text-white">
                  {member.full_name}
                </h3>

                {member.department && (
                  <p className="mt-2 text-xs text-slate-300">
                    {member.department}
                  </p>
                )}

                <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#D6B56D]">
                  Lihat profil
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>

      <div className="relative z-10 mt-8 flex items-center gap-5">
        <button
          type="button"
          aria-label="Pengurus sebelumnya"
          onClick={() =>
            setActive((current) => clamp(current - 1))
          }
          disabled={active === 0}
          className="grid size-11 place-items-center rounded-full border border-[#D6B56D]/40 text-[#D6B56D] transition hover:bg-[#D6B56D] hover:text-[#071426] disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>

        <p
          className="w-16 text-center text-sm tabular-nums text-slate-300"
          aria-live="polite"
        >
          {active + 1} / {items.length}
        </p>

        <button
          type="button"
          aria-label="Pengurus berikutnya"
          onClick={() =>
            setActive((current) => clamp(current + 1))
          }
          disabled={active === items.length - 1}
          className="grid size-11 place-items-center rounded-full border border-[#D6B56D]/40 text-[#D6B56D] transition hover:bg-[#D6B56D] hover:text-[#071426] disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>

      <p className="relative z-10 mt-4 text-center text-[11px] text-slate-500">
        Gunakan tombol panah untuk berpindah
      </p>
    </section>
  );
}
