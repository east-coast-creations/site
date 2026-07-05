import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, priority: 1 },
    { url: `${SITE_URL}/portfolio/`, lastModified: now, priority: 0.9 },
    { url: `${SITE_URL}/services/`, lastModified: now, priority: 0.9 },
    { url: `${SITE_URL}/about/`, lastModified: now, priority: 0.6 },
    { url: `${SITE_URL}/contact/`, lastModified: now, priority: 0.8 },
    { url: `${SITE_URL}/schedule/`, lastModified: now, priority: 0.9 },
    { url: `${SITE_URL}/pay/`, lastModified: now, priority: 0.7 },
  ];
}
