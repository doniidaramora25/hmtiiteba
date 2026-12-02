# HMTI ITEBA — Production Starter 2026/2027

Next.js App Router + TypeScript + Supabase (PostgreSQL/Auth/Storage) + Vercel.

## Prasyarat
- Node.js 20.9 atau lebih baru
- Akun GitHub
- Akun Supabase
- Akun Vercel

## Jalankan lokal
1. Install dependency: `npm install`
2. Salin `.env.example` menjadi `.env.local`
3. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase > Project Settings > API.
4. Di Supabase SQL Editor, jalankan seluruh `supabase/schema.sql`.
5. Jalankan `npm run dev`, buka http://localhost:3000.

## Membuat admin pertama
1. Supabase Dashboard > Authentication > Users > Add user.
2. Buat akun menggunakan email pengurus dan password sementara yang kuat.
3. Salin UUID user tersebut.
4. Jalankan query berikut di SQL Editor (ganti UUID dan nama):
   `update public.profiles set role='admin', full_name='Nama Pengurus' where id='UUID_USER';`
5. Buka `/admin/login` dan login.
6. Jangan pernah membagikan service_role key. Website ini hanya menggunakan anon/publishable key + RLS.

## Deploy gratis ke Vercel
1. Push folder proyek ke repository GitHub.
2. Vercel > Add New > Project > Import repository.
3. Framework terdeteksi sebagai Next.js.
4. Tambahkan environment variables dari `.env.local` ke Project Settings > Environment Variables.
5. Deploy. Subdomain `*.vercel.app` akan diberikan otomatis.
6. Setelah deploy, uji halaman publik, `/admin/login`, login admin, dan alur artikel draft > publish.

## Yang sudah tersedia dalam starter
- Website publik membaca artikel dan program yang published dari Supabase.
- Login pengurus melalui Supabase Auth.
- Dashboard ringkasan data.
- Form tambah artikel sebagai draft, terbitkan, dan hapus artikel.
- Schema database untuk profil, artikel, program, pengurus, galeri, anggota, inquiry, donasi.
- Row Level Security (RLS) dan bucket media dengan kebijakan staff.

## Batasan yang perlu diselesaikan sebelum launch publik
- Dashboard CRUD saat ini baru mencakup artikel. Program, pengurus, galeri, anggota, inquiry, dan donasi perlu UI CRUD lanjutan.
- Formulir pendaftaran anggota, kontak, dan donasi belum dihubungkan ke alur publik.
- Halaman publik perlu ditambahkan untuk detail artikel/program, pengurus, galeri, FAQ, dan donasi.
- Ganti konten contoh, foto, email, tautan sosial, serta logo dengan aset resmi.
- Verifikasi isi kebijakan privasi, persetujuan pemrosesan data, dan kebijakan retensi data anggota.
- Tambahkan rate limiting/CAPTCHA untuk endpoint formulir sebelum dibuka untuk publik.
- Tambahkan backup database, monitoring, dan akun admin cadangan.
- Jalankan `npm run build` dan audit aksesibilitas/performa sebelum domain diumumkan.

## Struktur
- `app/` — halaman publik, login, dashboard, server actions
- `lib/supabase/` — client server dan refresh session
- `supabase/schema.sql` — database, RLS, storage bucket
- `.env.example` — konfigurasi lokal

## Fitur dokumentasi foto artikel

Versi ini mendukung foto sampul dan hingga 12 foto dokumentasi pada setiap artikel.

Sebelum memakai upload dokumentasi:
1. Buka Supabase Dashboard → SQL Editor → Create a new snippet.
2. Salin seluruh isi `supabase/article-images-migration.sql` dan klik Run.
3. Pastikan bucket Storage `hmti-media` sudah tersedia (dibuat oleh `supabase/schema.sql`).
4. Pastikan `.env.local` sudah berisi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Jalankan ulang aplikasi dengan `npm run dev`.

Di dashboard admin, formulir artikel menyediakan Foto sampul dan Dokumentasi kegiatan. Format yang diterima JPG, PNG, dan WebP; maksimal 5 MB per gambar dan 12 foto dokumentasi per artikel. Caption dokumentasi diisi satu per baris mengikuti urutan file yang dipilih. Setelah artikel diterbitkan, sampul tampil pada kartu artikel di halaman utama dan foto dokumentasi tampil pada halaman detail `/artikel/[id]`.

## Modul Struktur Kepengurusan 2026/2027

Pembaruan ini menambahkan pengelolaan `team_members` pada dashboard admin dan bagian Struktur Kepengurusan di halaman publik.

### Fitur
- Tambah pengurus dengan nama, jabatan, divisi, periode, urutan, foto, dan status publikasi.
- Edit data pengurus dan ganti foto (foto lama tetap dipakai jika tidak mengunggah foto baru).
- Hapus data pengurus.
- Tampilkan/sembunyikan profil dari website publik.
- Foto diunggah ke bucket Supabase Storage `hmti-media` pada folder `team/`.

### Struktur jabatan yang didukung
- Ketua dan Wakil Ketua
- Sekretaris 1 dan Sekretaris 2
- Bendahara 1 dan Bendahara 2
- Kepala Divisi dengan pilihan divisi: Humas (Hubungan Masyarakat), Mikat (Minat dan Bakat), Tekpe (Teknologi Pembelajaran), Medinfo (Media dan Informasi), dan Wirus (Kewirausahaan)
- Anggota

### Cara menerapkan pembaruan
1. Cadangkan folder project saat ini.
2. Salin folder `app/` dari paket pembaruan ini ke project lokal (gabungkan/replace file yang diminta), termasuk `app/admin/team-actions.ts`.
3. Pastikan `.env.local` project tetap ada dan berisi URL serta publishable/anon key Supabase.
4. Tidak perlu migration SQL baru jika `supabase/schema.sql` awal sudah berhasil dijalankan: tabel `team_members`, RLS, dan bucket `hmti-media` sudah disiapkan oleh schema awal.
5. Jalankan `npm install` jika dependency belum terpasang, lalu `npm run dev`.
6. Login di `/admin`, isi data pengurus satu per satu, lalu pastikan opsi “Tampilkan di website publik” aktif.
7. Periksa bagian `#kepengurusan` di halaman utama.

Foto pengurus opsional; jika belum ada foto, halaman publik menampilkan placeholder inisial nama. Unggah JPG, PNG, atau WebP maksimal 5 MB.
