import type { MetadataRoute } from "next";
import { alleyPath, SITE, tradePath } from "@/lib/links.ts";
import { savedAlleys, savedWeek } from "@/lib/server.ts";
import { TRADE_NAMES } from "@/lib/words.ts";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/words", "/names", ...TRADE_NAMES.map(tradePath), ...savedAlleys.map((alley) => alleyPath(alley.name))];
  return [...paths.map((path) => ({ url: SITE + path, lastModified: savedWeek })), { url: `${SITE}/about` }];
}
