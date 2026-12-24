import type { MetadataRoute } from "next";
import { SITE } from "@/lib/links.ts";

export default function robots(): MetadataRoute.Robots {
  // 공유 그림(/api/picture)은 메신저와 검색 로봇이 받아야 하므로 막지 않는다.
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/alley", "/api/sign"] }, sitemap: `${SITE}/sitemap.xml` };
}
