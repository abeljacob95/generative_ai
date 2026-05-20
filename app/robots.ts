import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/docs", "/login", "/signup"],
      disallow: ["/api/", "/content-generator/", "/poster-generator/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
