import type { MetadataRoute } from "next";
import { alleyPath, SITE } from "@/lib/links.ts";
import { savedAlleys, savedWeek } from "@/lib/server.ts";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/names", ...savedAlleys.map((alley) => alleyPath(alley.name))];
  return [...paths.map((path) => ({ url: SITE + path, lastModified: savedWeek })), { url: `${SITE}/about` }];
}
