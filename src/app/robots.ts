import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { isIndexableHost } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexableHost) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/dashboard" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
