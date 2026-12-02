"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <div className="desktopNav">
        <a href="#tentang">Tentang</a>
        <a href="#program">Program</a>
        <a href="#artikel">Artikel</a>
        <Link href="/kepengurusan">Kepengurusan</Link>
        <a href="#kontak">Kontak</a>
        <Link className="btn" href="/admin/login">
          SIGN IN
        </Link>
      </div>

      <button
        type="button"
        className="mobileMenuButton"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={isOpen}
        aria-controls="mobileDropdown"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div className="mobileDropdown" id="mobileDropdown">
          <a href="#tentang" onClick={closeMenu}>Tentang</a>
          <a href="#program" onClick={closeMenu}>Program</a>
          <a href="#artikel" onClick={closeMenu}>Artikel</a>
          <Link href="/kepengurusan" onClick={closeMenu}>
            Kepengurusan
          </Link>
          <a href="#kontak" onClick={closeMenu}>Kontak</a>
          <Link
            className="mobileSignIn"
            href="/admin/login"
            onClick={closeMenu}
          >
            SIGN IN
          </Link>
        </div>
      )}
    </>
  );
}
