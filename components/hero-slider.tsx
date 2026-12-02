
"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    eyebrow: "HIMPUNAN MAHASISWA TEKNIK INDUSTRI · ITEBA",
    overline: "PERIODE KEPENGURUSAN 2026/2027",
    title: "Menghubungkan ide.",
    secondTitle: "Menciptakan dampak.",
    script: "Engineering a better tomorrow.",
    description:
      "Ruang tumbuh bagi mahasiswa Teknik Industri ITEBA untuk belajar, berkolaborasi, dan menghadirkan solusi bagi masa depan.",
    image:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1600&q=85",
    alt: "Mahasiswa berkolaborasi di lingkungan kampus",
  },
  {
    eyebrow: "INNOVATION · COLLABORATION · CREATIVITY",
    overline: "BERSAMA MEMBANGUN MASA DEPAN",
    title: "Berani berinovasi.",
    secondTitle: "Siap berkolaborasi.",
    script: "Ideas become meaningful through action.",
    description:
      "Mengembangkan kreativitas, kemampuan berpikir kritis, dan kolaborasi untuk menjawab tantangan dunia industri.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",
    alt: "Mahasiswa bekerja sama dalam sebuah tim",
  },
  {
    eyebrow: "ACTIVITY · ACHIEVEMENT · EXPERIENCE",
    overline: "SATU ORGANISASI, BANYAK CERITA",
    title: "Tumbuh bersama.",
    secondTitle: "Bergerak berdampak.",
    script: "Create experiences. Inspire changes.",
    description:
      "Menjadi bagian dari perjalanan mahasiswa Teknik Industri melalui kegiatan, pengalaman, dan kontribusi nyata.",
    image:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1600&q=85",
    alt: "Mahasiswa mengikuti kegiatan bersama",
  },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  function nextSlide() {
    setActive((current) => (current + 1) % slides.length);
  }

  function prevSlide() {
    setActive(
      (current) => (current - 1 + slides.length) % slides.length
    );
  }

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = slides[active];

  return (
    <section
      className="hero heroLuxury heroSlider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Informasi HMTI ITEBA"
    >
      <div className="wrap heroGrid">
        <div className="heroContent" key={active}>
          <span className="eyebrow heroEyebrow">
            {slide.eyebrow}
          </span>

          <p className="heroOverline">{slide.overline}</p>

          <h1 className="heroTitle">
            <em>{slide.title}</em>
            <br />
            <em>{slide.secondTitle}</em>
          </h1>

          <p className="heroScript script-accent">
            {slide.script}
          </p>

          <p className="lead heroDescription">
            {slide.description}
          </p>

          <div className="heroActions">
            <a className="btn gold" href="#program">
              Jelajahi program & kegiatan
            </a>

            <a className="btn heroSecondaryBtn" href="#tentang">
              Tentang kami
            </a>
          </div>

          <div className="heroFootnote">
            <span className="heroFootnoteLine"></span>
            <span>BERKOLABORASI · BERINOVASI · BERDAMPAK</span>
          </div>
        </div>

        <div className="heroVisual">
          <img
            className="heroImg"
            src={slide.image}
            alt={slide.alt}
          />

          <div className="heroImageFrame"></div>

          <div className="heroImageCaption">
            <span>HMTI ITEBA</span>
            <span>2026 — 2027</span>
          </div>
        </div>
      </div>

      <div className="heroSliderControls">
        <button
          type="button"
          className="heroArrow"
          onClick={prevSlide}
          aria-label="Slide sebelumnya"
        >
          &#8592;
        </button>

        <div className="heroDots">
          {slides.map((item, index) => (
            <button
              key={item.overline}
              type="button"
              className={`heroDot ${active === index ? "active" : ""}`}
              onClick={() => setActive(index)}
              aria-label={`Tampilkan slide ${index + 1}`}
              aria-current={active === index ? "true" : undefined}
            />
          ))}
        </div>

        <span className="heroCounter">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(slides.length).padStart(2, "0")}
        </span>

        <button
          type="button"
          className="heroArrow"
          onClick={nextSlide}
          aria-label="Slide berikutnya"
        >
          &#8594;
        </button>
      </div>
    </section>
  );
}
