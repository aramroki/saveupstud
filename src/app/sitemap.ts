import type { MetadataRoute } from "next";
import { getSitemapCodes } from "@/features/admission/queries";
import { getSiteUrl } from "@/lib/site-url";

const routes = [
  "/",
  "/abiturient",
  "/budget",
  "/food",
  "/cities",
  "/favorites",
  "/compare",
  "/about",
  "/privacy",
  "/disclaimer",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const { gops, universities } = await getSitemapCodes();

  return [
    ...routes.map((route) => ({
      url: `${siteUrl}${route}`,
      changeFrequency: "monthly" as const,
      priority: route === "/" ? 1 : 0.7,
    })),
    ...gops.map((code) => ({
      url: `${siteUrl}/program/${code}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...universities.map((code) => ({
      url: `${siteUrl}/universities/${code}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
