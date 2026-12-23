import Link from "next/link";
import { BookOpen } from "lucide-react";
import { BLOG_CATEGORIES } from "@/lib/blog/categories";
import type { BlogCardData } from "@/lib/blog/queries";
import BlogCard from "./BlogCard";

export default function BlogIndex({
  posts,
  activeCategory,
  title,
  description,
}: {
  posts: BlogCardData[];
  activeCategory?: string;
  title: string;
  description: string;
}) {
  const chip = (active: boolean) =>
    `px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
      active
        ? "bg-primary text-white border-primary"
        : "bg-background text-primary border-muted hover:border-secondary hover:text-secondary"
    }`;

  return (
    <div className="pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center max-w-3xl mx-auto mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold tracking-wider uppercase">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Blog</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-primary tracking-tight">
            {title}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            {description}
          </p>
        </header>

        <nav
          aria-label="Kategori artikel"
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          <Link href="/blog" className={chip(!activeCategory)}>
            Semua
          </Link>
          {BLOG_CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/blog/kategori/${c.value}`}
              className={chip(activeCategory === c.value)}
            >
              {c.label}
            </Link>
          ))}
        </nav>

        {posts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-muted rounded-3xl text-muted-foreground">
            <p className="font-bold text-primary">Belum ada artikel di sini.</p>
            <p className="text-sm mt-1">Silakan kembali lagi nanti.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {posts.map((post, i) => (
              <BlogCard key={post._id} post={post} priority={i < 3} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
