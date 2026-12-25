import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Home,
  ListTree,
} from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { prepareArticle } from "@/lib/blog/html";
import { categoryLabel } from "@/lib/blog/categories";
import { getAllPostSlugs, getPost, getRelatedPosts } from "@/lib/blog/queries";
import { SITE_NAME, absoluteUrl, formatDateId } from "@/lib/blog/site";
import BlogCard from "@/components/blog/BlogCard";
import BlogCta from "@/components/blog/BlogCta";
import styles from "@/components/blog/blog-prose.module.css";

// harus angka langsung (Next.js tidak membaca konstanta dari file lain)
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getAllPostSlugs();
  return posts.map((p) => ({ slug: p.slug }));
}

const ogImage = (cover: unknown) =>
  cover
    ? urlFor(cover).width(1200).height(630).fit("crop").auto("format").url()
    : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post)
    return { title: "Artikel tidak ditemukan", robots: { index: false } };

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const url = absoluteUrl(`/blog/${post.slug}`);
  const image = ogImage(post.coverImage);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "id_ID",
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      authors: [post.author || SITE_NAME],
      ...(image
        ? {
            images: [
              {
                url: image,
                width: 1200,
                height: 630,
                alt: post.coverAlt || post.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const article = prepareArticle(post.body);
  const related = await getRelatedPosts(post.slug, post.category);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const label = categoryLabel(post.category);
  const date = formatDateId(post.publishedAt);
  const cover = post.coverImage
    ? urlFor(post.coverImage)
        .width(1400)
        .height(788)
        .fit("crop")
        .auto("format")
        .url()
    : null;
  const toc = article.headings.filter((h) => h.level === 2);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      ...(ogImage(post.coverImage)
        ? { image: [ogImage(post.coverImage)] }
        : {}),
      datePublished: post.publishedAt || post._createdAt,
      dateModified: post._updatedAt,
      inLanguage: "id-ID",
      author: post.author
        ? { "@type": "Person", name: post.author }
        : { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl("/"),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Beranda",
          item: absoluteUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: absoluteUrl("/blog"),
        },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <div className="pt-28 pb-20 bg-background">
      {jsonLd.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          // "<" di-escape supaya isi artikel tidak bisa menutup tag script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
          }}
        />
      ))}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm mb-6">
          <ol className="flex items-center gap-1.5 flex-wrap text-muted-foreground font-medium">
            <li>
              <Link
                href="/"
                className="flex items-center gap-1 hover:text-primary transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60" />
            </li>
            <li>
              <Link
                href="/blog"
                className="hover:text-primary transition-colors"
              >
                Blog
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60" />
            </li>
            <li className="font-bold text-primary truncate max-w-[180px] sm:max-w-xs">
              {post.title}
            </li>
          </ol>
        </nav>

        <article>
          <header className="space-y-4 mb-8">
            {label && (
              <Link
                href={`/blog/kategori/${post.category}`}
                className="inline-block px-3.5 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold tracking-wider uppercase hover:bg-secondary/20 transition-colors"
              >
                {label}
              </Link>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary tracking-tight leading-tight">
              {post.title}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-muted-foreground pt-1">
              <span className="font-bold text-primary">
                {post.author || SITE_NAME}
              </span>
              {date && (
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-secondary" />
                  <time dateTime={post.publishedAt}>{date}</time>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-secondary" />
                {article.readingMinutes} menit baca
              </span>
            </div>
          </header>

          {cover && (
            <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-muted shadow-sm mb-10">
              <Image
                src={cover}
                alt={post.coverAlt || post.title}
                fill
                priority
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover"
              />
            </div>
          )}

          {toc.length >= 3 && (
            <nav
              aria-label="Daftar isi"
              className="mb-10 bg-muted/20 border border-muted rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 text-primary font-bold mb-3">
                <ListTree className="w-5 h-5 text-secondary" />
                Daftar Isi
              </div>
              <ol className="space-y-1.5 text-sm font-medium list-decimal pl-5 marker:text-secondary">
                {toc.map((h) => (
                  <li key={h.id}>
                    <Link
                      href={`#${h.id}`}
                      className="text-primary/80 hover:text-secondary transition-colors"
                    >
                      {h.text}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div
            className={styles.prose}
            // HTML sudah dibersihkan (sanitize) saat disimpan dan sekali lagi di sini
            dangerouslySetInnerHTML={{ __html: article.html }}
          />
        </article>

        <div className="mt-14">
          <BlogCta title={post.title} />
        </div>
      </div>

      {related.length > 0 && (
        <section
          aria-labelledby="artikel-terkait"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16"
        >
          <h2
            id="artikel-terkait"
            className="text-2xl font-extrabold text-primary mb-6"
          >
            Artikel Terkait
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {related.map((p) => (
              <BlogCard key={p._id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
