"use client";

import { useState } from "react";

type GalleryLightboxProps = {
  src: string;
  alt: string;
};

export default function GalleryLightbox({
  src,
  alt,
}: GalleryLightboxProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="galleryLightboxTrigger"
        onClick={() => setIsOpen(true)}
        aria-label="Perbesar foto dokumentasi"
      >
        <img src={src} alt={alt} className="galleryDetailImage" />
        <span>Perbesar foto ↗</span>
      </button>

      {isOpen && (
        <div
          className="galleryLightboxOverlay"
          onClick={() => setIsOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            className="galleryLightboxClose"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup foto"
          >
            ✕
          </button>

          <img
            src={src}
            alt={alt}
            className="galleryLightboxImage"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
