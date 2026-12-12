import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createArticle, publishArticle, deleteArticle, logout } from "./actions";
import { createTeamMember, updateTeamMember, deleteTeamMember } from "./team-actions";
import {createGalleryItem, updateGalleryItem, deleteGalleryItem } from "./gallery-actions";
export default async function Admin({ searchParams }: { searchParams: Promise<{success?:string}> }) {
  const { success } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id",user.id).single();
  if (!profile || !["admin","editor"].includes(profile.role)) return <main className="wrap section"><h1>Akses belum diaktifkan</h1><p>Akun ini belum memiliki peran admin/editor. Minta administrator menambahkan profil dengan role yang sesuai.</p><form action={logout}><button className="btn">Keluar</button></form></main>;
 const [
  { data: articles },
  { data: teamMembers },
  { data: galleryItems },
  { count: articleCount },
  { count: programCount },
  { count: memberCount },
] = await Promise.all([
  supabase.from("articles").select("id,title,category,published,created_at,cover_url").order("created_at", { ascending: false }).limit(20),
  supabase.from("team_members").select("id,full_name,position,department,photo_url,period,sort_order,published,bio,responsibilities").order("sort_order", { ascending: true }).order("full_name", { ascending: true }),
  supabase.from("gallery_items").select("id,title,image_url,event_date,description,drive_url,published,created_at").order("event_date", { ascending: false }),
  supabase.from("articles").select("*", { count: "exact", head: true }),
  supabase.from("programs").select("*", { count: "exact", head: true }),
  supabase.from("members").select("*", { count: "exact", head: true }),
]);
  return <main className="adminShell"><header className="adminHead"><div className="wrap nav"><Link className="brand" style={{color:"white"}} href="/">HMTI <span>ITEBA</span> / ADMIN</Link><form action={logout}><button className="btn gold">Keluar</button></form></div></header><div className="wrap adminLayout"><aside className="sidebar"><b>MENU PENGELOLAAN</b><a href="#overview">Ringkasan</a><a href="#artikel">Artikel</a><a href="#galeri-admin">Galeri</a><a href="#buat">Tulis artikel</a><a href="#pengurus">Kepengurusan</a><a href="#tambah-pengurus">Tambah pengurus</a><Link href="/">Lihat website ↗</Link></aside><div><section className="panel" id="overview"><span className="eyebrow">DASHBOARD · PERIODE 2026/2027</span><h1>Selamat datang, {profile.full_name || user.email}</h1><p className="muted">Kelola informasi publik HMTI ITEBA dari satu tempat.</p>{success&&<p className="success">{success}</p>}<div className="cards"><div className="card"><b style={{fontSize:28}}>{articleCount??0}</b><p>Total artikel</p></div><div className="card"><b style={{fontSize:28}}>{programCount??0}</b><p>Program</p></div><div className="card"><b style={{fontSize:28}}>{memberCount??0}</b><p>Anggota terdaftar</p></div></div></section>
  <section className="panel" id="buat" style={{marginTop:20}}><h1>Tulis artikel</h1><p className="muted">Artikel baru disimpan sebagai draft dan tidak tampil di website publik sampai diterbitkan.</p><form className="form" action={createArticle}><label>Judul<input name="title" required maxLength={160}/></label><label>Kategori<input name="category" defaultValue="Kabar HMTI" maxLength={60}/></label><label>Ringkasan<textarea name="excerpt" required rows={2} maxLength={300}/></label><label>Isi artikel<textarea name="body" required rows={7} placeholder="Ceritakan kegiatan, tujuan, dan hasilnya..."/></label><label>Foto sampul artikel <small className="muted">JPG, PNG, atau WebP · Maks. 5 MB</small><input type="file" name="cover" accept="image/jpeg,image/png,image/webp"/></label><label>Dokumentasi kegiatan <small className="muted">Pilih hingga 12 foto · Maks. 5 MB per foto</small><input type="file" name="gallery" accept="image/jpeg,image/png,image/webp" multiple/></label><label>Caption dokumentasi <small className="muted">Opsional, satu caption per baris mengikuti urutan foto</small><textarea name="captions" rows={3} placeholder="Pembukaan kegiatan\nSesi pemaparan materi\nFoto bersama"/></label><button className="btn">Simpan artikel dan dokumentasi sebagai draft</button></form></section>
  <section className="panel" id="artikel" style={{marginTop:20}}><h1>Daftar artikel</h1>{articles?.length?<div style={{overflowX:"auto"}}><table className="table"><thead><tr><th>Judul</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{articles.map(a=><tr key={a.id}><td>{a.cover_url&&<img src={a.cover_url} alt="" style={{width:72,height:48,objectFit:"cover",borderRadius:5,display:"block",marginBottom:6}}/>}<b>{a.title}</b><br/><small>{a.category}</small></td><td>{a.published?"Terbit":"Draft"}</td><td style={{display:"flex",gap:8}}>{!a.published&&<form action={publishArticle}><input type="hidden" name="id" value={a.id}/><button className="btn" style={{padding: "7px 10px"}}>Terbitkan</button></form>}<form action={deleteArticle}><input type="hidden" name="id" value={a.id}/><button className="btn" style={{background:"#8b3030",padding:"7px 10px"}}>Hapus</button></form></td></tr>)}</tbody></table></div>:<p className="muted">Belum ada artikel. Buat artikel pertama di formulir di atas.</p>}</section>
  <section id="galeri-admin" className="admin-section">
  <h1>Kelola Galeri</h1>
  <p className="muted">Tambah dan kelola dokumentasi kegiatan HMTI.</p>

  <form
    className="form"
    action={createGalleryItem}
    encType="multipart/form-data"
  >
    <label>Judul Dokumentasi</label>
    <input name="title" type="text" required />

    <label>Tanggal Kegiatan</label>
    <input name="event_date" type="date" required />

    <label>Deskripsi</label>
    <textarea name="description" rows={4} />

    <label>Link Google Drive Dokumentasi</label>
    <input
      name="drive_url"
      type="url"
      placeholder="https://drive.google.com/drive/folders/..."
    />

    <label>Foto Dokumentasi</label>
    <input
      name="photo"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      required
    />

    <label>
      <input type="checkbox" name="published" defaultChecked />
      Tampilkan di website
    </label>

    <button className="btn" type="submit">
      Tambahkan Dokumentasi
    </button>
  </form>

  <h2>Daftar Dokumentasi</h2>

  {galleryItems?.length ? (
    <div style={{ overflowX: "auto" }}>
      <table className="table">
        <thead>
          <tr>
            <th>Dokumentasi</th>
            <th>Tanggal</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {galleryItems.map((item) => (
            <tr key={item.id}>
              <td>
                <img
                  src={item.image_url}
                  alt={item.title}
                  style={{
                    width: 72,
                    height: 48,
                    objectFit: "cover",
                    borderRadius: 5,
                  }}
                />
                <br />
                <b>{item.title}</b>
                <br />
                <small>{item.description}</small>
              </td>
              <td>{item.event_date}</td>
              <td>{item.published ? "Terbit" : "Draft"}</td>
              <td>
                <details>
                  <summary>Edit</summary>

                  <form
                    action={updateGalleryItem}
                    encType="multipart/form-data"
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={item.id}
                    />

                    <label>Judul</label>
                    <input
                      name="title"
                      defaultValue={item.title}
                      required
                    />

                    <label>Tanggal</label>
                    <input
                      name="event_date"
                      type="date"
                      defaultValue={item.event_date}
                      required
                    />

                    <label>Deskripsi</label>
                    <textarea
                      name="description"
                      defaultValue={item.description || ""}
                    />

                    <label>Link Google Drive Dokumentasi</label>
                    <input
                      name="drive_url"
                      type="url"
                      defaultValue={item.drive_url || ""}
                      placeholder="https://drive.google.com/drive/folders/..."
                    />

                    <label>Ganti Foto (opsional)</label>
                    <input
                      name="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                    />

                    <label>
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={item.published}
                      />
                      Tampilkan di website
                    </label>

                    <button className="btn" type="submit">
                      Simpan Perubahan
                    </button>
                  </form>
                </details>

                <form action={deleteGalleryItem}>
                  <input
                    type="hidden"
                    name="id"
                    value={item.id}
                  />
                  <button
                    className="btn"
                    type="submit"
                    style={{
                      background: "#8b3030",
                      padding: "7px 10px",
                    }}
                  >
                    Hapus
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="muted">Belum ada dokumentasi.</p>
  )}
</section>
  <section className="panel" id="pengurus" style={{marginTop:20}}><h1>Struktur kepengurusan</h1><p className="muted">Kelola profil pengurus periode 2026/2027. Foto bersifat opsional dan dapat diperbarui kapan saja.</p>{teamMembers?.length?<div style={{overflowX:"auto"}}><table className="table"><thead><tr><th>Pengurus</th><th>Jabatan / Divisi</th><th>Periode</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{teamMembers.map((m:any)=><tr key={m.id}><td>{m.photo_url&&<img src={m.photo_url} alt={m.full_name} style={{width:54,height:54,objectFit:"cover",borderRadius:8,display:"block",marginBottom:5}}/>}<b>{m.full_name}</b></td><td>{m.position}<br/><small>{m.department||"Pengurus inti"}</small></td><td>{m.period}</td><td>{m.published?"Tampil":"Disembunyikan"}</td><td><details><summary style={{cursor:"pointer",fontWeight:700}}>Edit</summary><form className="form teamEditForm" action={updateTeamMember}><input type="hidden" name="id" value={m.id}/><label>Nama<input name="full_name" defaultValue={m.full_name} required/></label><label>Jabatan<input name="position" defaultValue={m.position} required/></label><label>Divisi<input name="department" defaultValue={m.department||""}/></label>
<label>
  Biodata
  <textarea
    name="bio"
    defaultValue={m.bio || ""}
    rows={3}
    placeholder="Tuliskan biodata singkat pengurus..."
  />
</label>

<label>
  Tanggung Jawab
  <textarea
    name="responsibilities"
    defaultValue={m.responsibilities || ""}
    rows={4}
    placeholder="Tuliskan tugas dan tanggung jawab pengurus..."
  />
</label>
<label>Urutan<input type="number" name="sort_order" defaultValue={m.sort_order}/></label><label>Ganti foto<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"/></label><label className="checkLabel"><input type="checkbox" name="published" defaultChecked={m.published}/> Tampilkan di website</label><button className="btn">Simpan perubahan</button></form></details><form action={deleteTeamMember} style={{marginTop:8}}><input type="hidden" name="id" value={m.id}/><button className="btn dangerBtn">Hapus</button></form></td></tr>)}</tbody></table></div>:<p className="muted">Belum ada data pengurus. Tambahkan pengurus pertama melalui formulir di bawah.</p>}</section>
  <section className="panel" id="tambah-pengurus" style={{marginTop:20}}>
  <h1>Tambah pengurus</h1>
  <p className="muted">Gunakan jabatan sesuai struktur resmi HMTI ITEBA.</p>
  <form className="form" action={createTeamMember}><label>Nama lengkap<input name="full_name" required maxLength={120} placeholder="Nama pengurus"/></label>
  <label>Jabatan<select name="position" required defaultValue=""><option value="" disabled>
    Pilih jabatan</option>
    <option>Ketua Umum HMTI</option>
    <option>Wakil Ketua Umum HMTI</option>
    <option>Sekretaris 1</option>
    <option>Sekretaris 2</option>
    <option>Bendahara 1</option>
    <option>Bendahara 2</option>
    <option>Kepala Divisi</option>
    <option>Wakil Kepala Divisi</option>
    <option>Anggota</option></select></label>
    <label>Divisi (opsional)<select name="department" defaultValue="">
      <option value="">Pengurus BPH / Tidak ada divisi</option>
      <option>Humas (Hubungan Masyarakat)</option>
      <option>Mikat (Minat dan Bakat)</option>
      <option>Tekpe (Teknologi Pembelajaran)</option>
      <option>Medinfo (Media dan Informasi)</option>
      <option>Wirus (Kewirausahaan)</option></select></label>

<label>
  Biodata
  <textarea
    name="bio"
    rows={3}
    placeholder="Tuliskan biodata singkat pengurus..."
  />
</label>

<label>
  Tanggung Jawab
  <textarea
    name="responsibilities"
    rows={4}
    placeholder="Tuliskan tugas dan tanggung jawab pengurus..."
  />
</label>
<label>Urutan tampilan<input type="number" name="sort_order" defaultValue="0"/></label><label>Foto pengurus <small className="muted">JPG, PNG, atau WebP · Maks. 5 MB</small><input type="file" name="photo" accept="image/jpeg,image/png,image/webp"/></label><label className="checkLabel"><input type="checkbox" name="published" defaultChecked/> Tampilkan di website publik</label><button className="btn">Simpan data pengurus</button></form></section>
  <p className="muted" style={{fontSize:11,marginTop:20}}>Login: {user.email} · Peran: {profile.role}</p></div></div></main>;
}