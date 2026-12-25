import type { MetadataRoute } from "next";
import { items } from "@/data/clothes";
import { pairs } from "@/data/pairs";
import { shops } from "@/data/shops";
import { stories } from "@/data/stories";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/pairs", "/search", "/shops", "/stories", ...items.map((i) => `/item/${i.slug}`), ...pairs.map((p) => `/pairs/${p.top}/${p.bottom}`), ...shops.map((s) => `/shops/${s.slug}`), ...stories.map((s) => `/stories/${s.slug}`)].map((u) => ({ url: siteUrl + u })); }
