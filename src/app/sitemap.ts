import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // A static export has no per-page edit date, so the build time stands in for it.
  return [{ url: site.url, lastModified: new Date() }];
}
