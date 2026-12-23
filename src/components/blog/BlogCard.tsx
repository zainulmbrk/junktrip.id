import Image from "next/image";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { categoryLabel } from "@/lib/blog/categories";
import { formatDateId } from "@/lib/blog/site";
import type { BlogCardData } from "@/lib/blog/queries";

export default function BlogCard({
  post,
  priority = false,
}: {
  post: BlogCardData;
  priority?: boolean;
}) {
  const href = `/blog/${post.slug}`;
  const label = categoryLabel(post.category);
  const date = formatDateId(post.publishedAt);
  const image = post.coverImage
    ? urlFor(post.coverImage).width(800).height(450).fit("crop").auto("format").url()
    : null;

  return (
    <article className="bg-background rounded-3xl overflow-hidden border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col group">
      <Link
        href={href}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-muted/40"
        tabIndex={-1}
        aria-hidden="true"
      >
        {image && (
          <Image
            src={image}
            alt={post.coverAlt || post.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        {label && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-primary/85 backdrop-blur-md text-white text-xs font-bold rounded-full">
            {label}
          </span>
        )}
      </Link>

      <div className="p-6 flex flex-col flex-1 gap-3">
        {date && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarDays className="w-3.5 h-3.5 text-secondary" />
            <time dateTime={post.publishedAt}>{date}</time>
          </div>
        )}
        <h2 className="text-xl font-bold text-primary leading-snug group-hover:text-secondary transition-colors line-clamp-2">
          <Link href={href}>{post.title}</Link>
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {post.excerpt}
        </p>
        <Link
          href={href}
          className="mt-auto pt-2 text-sm font-bold text-secondary group-hover:text-primary transition-colors"
        >
          Baca selengkapnya →
        </Link>
      </div>
    </article>
  );
}
