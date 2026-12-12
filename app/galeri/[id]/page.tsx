import GalleryLightbox from "@/components/gallery-lightbox";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function GalleryDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: item, error } = await supabase
    .from("gallery_items")
    .select("id,title,image_url,event_date,description,drive_url")
    .eq("id", id)
    .eq("published", true)
    .single();

  if (error || !item) {
    notFound();
  }

  const { data: otherItems } = await supabase
    .from("gallery_items")
    .select("id,title,event_date")
    .eq("published", true)
    .neq("id", id)
    .order("event_date", { ascending: false });

  const eventDate = new Date(item.event_date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });


  const sortedItems = [...(otherItems || []), item].sort(
    (a, b) =>
      new Date(b.event_date).getTime() -
      new Date(a.event_date).getTime()
    );

    const currentIndex = sortedItems.findIndex(
      (galleryItem) => galleryItem.id === item.id
    );

    const previousItem =
    currentIndex < sortedItems.length - 1
      ? sortedItems[currentIndex + 1]
      : null;

    const nextItem =
    currentIndex > 0
      ? sortedItems[currentIndex - 1]
      : null;

  return (
    <main className="section" style={{ minHeight: "100vh" }}>
      <div className="wrap" style={{ maxWidth: "900px" }}>
        <Link href="/#galeri" className="galleryRead">
          ← Kembali ke Galeri
        </Link>

        <article className="galleryDetail">   
          <GalleryLightbox
            src={item.image_url}
            alt={item.title}
          />

          <span className="eyebrow">DOKUMENTASI HMTI</span>

          <h1 style={{ margin: "12px 0" }}>{item.title}</h1>

          <p className="muted">{eventDate}</p>

          <p style={{ marginTop: "20px", lineHeight: 1.8 }}>
            {item.description || "Dokumentasi kegiatan HMTI ITEBA."}
          </p>

          {item.drive_url && (
            <a
              href={item.drive_url}
              target="_blank"
              rel="noopener noreferrer"
              className="galleryRead"
              style={{ marginTop: "24px" }}
            >
              Buka dokumentasi lengkap ↗
            </a>
          )}
          
        <div className="galleryNavigation">
        {previousItem ? (
            <Link
            href={`/galeri/${previousItem.id}`}
            className="galleryNavLink"
            >
            ← Dokumentasi Sebelumnya
            <span>{previousItem.title}</span>
            </Link>
        ) : (
            <div />
        )}

        {nextItem ? (
            <Link
            href={`/galeri/${nextItem.id}`}
            className="galleryNavLink galleryNavNext"
            >
            Dokumentasi Berikutnya →
            <span>{nextItem.title}</span>
            </Link>
        ) : null}
        </div>

        </article>
      </div>
    </main>
  );
}
