
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ArticleDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: article } = await supabase
    .from("articles")
    .select(
      "id,title,excerpt,body,category,cover_url,published_at"
    )
    .eq("id", id)
    .eq("published", true)
    .single();

  if (!article) notFound();

  const { data: images } = await supabase
    .from("article_images")
    .select("id,image_url,caption")
    .eq("article_id", id)
    .order("sort_order", { ascending: true });

  return (
    <>
      <header className="topbar">
        <nav className="wrap nav">
          <Link className="brand" href="/">
            HMTI <span>ITEBA</span>
          </Link>
          <Link className="btn" href="/#artikel">
            Kembali ke artikel
          </Link>
        </nav>
      </header>

      <main className="section">
        <article className="wrap articleDetail">
          <span className="eyebrow">{article.category}</span>
          <h1>{article.title}</h1>

          <p className="muted">
            {article.published_at
              ? new Date(article.published_at).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )
              : ""}
          </p>

          {article.cover_url && (
            <img
              className="articleCover"
              src={article.cover_url}
              alt={`Sampul ${article.title}`}
            />
          )}

          <p className="articleExcerpt">{article.excerpt}</p>

          <div className="articleBody">
            {article.body
              .split(/\r?\n/)
              .filter(Boolean)
              .map((paragraph: string, index: number) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>

          {images?.length ? (
            <section className="articleGallery">
              <h2>Dokumentasi kegiatan</h2>
              <div className="galleryGrid">
                {images.map((image) => (
                  <figure key={image.id}>
                    <img
                      src={image.image_url}
                      alt={
                        image.caption ||
                        `Dokumentasi ${article.title}`
                      }
                    />
                    {image.caption && (
                      <figcaption>{image.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </main>

      <footer className="footer">
        <div className="wrap">
          <strong>HMTI ITEBA</strong>
          <p>
            Himpunan Mahasiswa Teknik Industri · Institut Teknologi Batam
          </p>
        </div>
      </footer>
    </>
  );
}
