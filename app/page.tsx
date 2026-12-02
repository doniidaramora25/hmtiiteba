import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const [{ data: programs }, { data: articles }, { data: teamMembers }] = await Promise.all([
    supabase.from("programs").select("id,title,summary,category").eq("published", true).order("created_at", { ascending: false }).limit(3),
    supabase.from("articles").select("id,title,excerpt,category,published_at,cover_url").eq("published", true).order("published_at", { ascending: false }).limit(3),
    supabase.from("team_members").select("id,full_name,position,department,photo_url,period,sort_order").eq("published", true).order("sort_order", { ascending: true }).order("full_name", { ascending: true })
  ]);
  return <>
    
<header className="topbar">
  <nav className="wrap nav">
    <Link className="brand" href="/">
      <img
        src="/images/logo-hmti.png"
        alt="Logo HMTI ITEBA"
      />
      <span className="brandText">
        HMTI <span>ITEBA</span>
      </span>
    </Link>

    <div className="navlinks">
      <a href="#tentang">Tentang</a>
      <a href="#program">Program</a>
      <a href="#artikel">Artikel</a>
      <Link href="/kepengurusan">Kepengurusan</Link>
      <a href="#kontak">Kontak</a>
      <Link className="btn" href="/admin/login">
        SIGN IN
      </Link>
    </div>
  </nav>
</header>

    <main>
      
<section className="hero heroLuxury">
  <div className="wrap heroGrid">
    <div className="heroContent">
      <span className="eyebrow heroEyebrow">
        HIMPUNAN MAHASISWA TEKNIK INDUSTRI · ITEBA
      </span>

      <p className="heroOverline">PERIODE KEPENGURUSAN 2026/2027</p>

      <h1 className="heroTitle">
        <em>Menghubungkan ide.</em>
        <br />
        <em>Menciptakan dampak.</em>
      </h1>

      <p className="heroScript script-accent">
        Engineering a better tomorrow.
      </p>

      <p className="lead heroDescription">
        Ruang tumbuh bagi mahasiswa Teknik Industri ITEBA
        untuk belajar, berkolaborasi, dan menghadirkan
        solusi bagi masa depan.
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
        src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85"
        alt="Mahasiswa berkolaborasi di lingkungan kampus"
      />
      <div className="heroImageFrame"></div>
      <div className="heroImageCaption">
        <span>HMTI ITEBA</span>
        <span>2026 — 2027</span>
      </div>
    </div>
  </div>

  <div className="heroIndex">01 / 07</div>
</section>

      <section className="section" id="tentang"><div className="wrap"><span className="eyebrow">TENTANG KAMI</span><h2>Bukan sekadar organisasi.<br/>Ini tempat bertumbuh.</h2><p className="lead">HMTI ITEBA menjadi wadah mahasiswa Teknik Industri untuk mengembangkan potensi akademik, keterampilan profesional, kepemimpinan, dan kepedulian sosial.</p><div className="cards"><article className="card"><h3>Visi</h3><p>Menjadi himpunan yang progresif, kolaboratif, dan berdampak dalam mengembangkan potensi mahasiswa Teknik Industri.</p></article><article className="card"><h3>Misi</h3><p>Mendorong budaya akademik, mengembangkan keterampilan, membangun kolaborasi, dan menghadirkan program yang bermanfaat.</p></article><article className="card"><h3>Nilai</h3><p>Kolaboratif, progresif, inklusif, dan berorientasi pada dampak nyata.</p></article></div></div></section>
      <div className="stats"><div className="wrap" style={{display:"flex",gap:55,flexWrap:"wrap"}}><div><b>2026/27</b><span>Periode kepengurusan</span></div><div><b>3</b><span>Fokus pengembangan</span></div><div><b>1</b><span>Komunitas, satu tujuan</span></div></div></div>
      <section className="section" id="program"><div className="wrap"><span className="eyebrow">PROGRAM & KEGIATAN</span><h2>Ideas into action.</h2><div className="cards">{programs?.length ? programs.map(p=><article className="card" key={p.id}><span className="eyebrow">{p.category}</span><h3>{p.title}</h3><p className="muted">{p.summary}</p></article>) : <article className="card"><h3>Program segera hadir</h3><p className="muted">Informasi program akan diperbarui oleh pengurus HMTI ITEBA.</p></article>}</div></div></section>
      <section className="section" id="artikel" style={{background:"#fff"}}><div className="wrap"><span className="eyebrow">BERITA & WAWASAN</span><h2>Cerita dari HMTI.</h2><div className="cards">{articles?.length ? articles.map(a=><article className="card articleCard" key={a.id}>{a.cover_url && <img className="articleThumb" src={a.cover_url} alt={`Sampul ${a.title}`}/>}<span className="eyebrow">{a.category}</span><h3>{a.title}</h3><p className="muted">{a.excerpt}</p><Link className="articleRead" href={`/artikel/${a.id}`}>Baca artikel ↗</Link></article>) : <article className="card"><h3>Belum ada artikel terbit</h3><p className="muted">Artikel terbaru akan tampil di sini setelah dipublikasikan oleh admin.</p></article>}</div></div></section>
      <section className="section" id="kontak"><div className="wrap"><span className="eyebrow">MARI TERHUBUNG</span><h2>Bertumbuh bersama HMTI ITEBA.</h2><p className="lead">Untuk informasi keanggotaan, kolaborasi, atau kemitraan, hubungi pengurus melalui kanal resmi organisasi.</p><a className="btn gold" href="mailto:hmti@iteba.ac.id">Hubungi HMTI ↗</a></div></section>
    </main>
<footer className="footer">
  <div className="wrap">
    <strong>HMTI ITEBA</strong>
    <p>
      Himpunan Mahasiswa Teknik Industri · Institut Teknologi Batam
    </p>

    <div className="footerSocials">
      <a
        href="https://www.instagram.com/hmti.iteba/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram HMTI ITEBA"
      >
        <svg viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="5"/>
          <circle cx="12" cy="12" r="4"/>
          <circle cx="17.5" cy="6.5" r="1" className="fillIcon"/>
        </svg>
      </a>

      <a
        href="https://www.tiktok.com/@hmti.iteba"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TikTok HMTI ITEBA"
      >
        <svg viewBox="0 0 24 24">
          <path d="M14 3v11.2a4.2 4.2 0 1 1-4-4.2M14 3c.6 3.2 2.5 5.1 5.5 5.5"/>
        </svg>
      </a>

      <a
        href="mailto:hmtiiteba.official@gmail.com"
        aria-label="Email HMTI ITEBA"
      >
        <svg viewBox="0 0 24 24">
          <rect x="2.5" y="4.5" width="19" height="15" rx="2"/>
          <path d="m3.5 6 8.5 7 8.5-7"/>
        </svg>
      </a>
    </div>

    <small>
      © {new Date().getFullYear()} HMTI ITEBA. All rights reserved.
    </small>
  </div>
</footer>
  </>;
}
