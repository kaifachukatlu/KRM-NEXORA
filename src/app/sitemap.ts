import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/register", "/contact", "/privacy", "/terms", "/refund", ...projects.map((p) => `/projects/${p.slug}`)]
    .map((path) => ({ url: site.url + path }));
}
