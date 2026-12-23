import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/blog/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // halaman admin & API tidak perlu muncul di Google
        disallow: ["/dashboard", "/api/", "/admin"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
