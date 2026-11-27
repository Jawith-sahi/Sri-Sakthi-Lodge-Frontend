import { CANONICAL_ORIGIN, CANONICAL_HOST } from "@/seo/config/site.config";

/**
 * Enterprise Robots.txt Directives
 * Governs crawler access, blocks private admin & utility endpoints, and links canonical sitemap.
 */
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/en/booking/lookup",
          "/ta/booking/lookup",
          "/en/booking/success",
          "/ta/booking/success",
          "/en/booking/cancelled",
          "/ta/booking/cancelled",
          "/*?*ref=*",
          "/*?*token=*",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/en/booking/lookup",
          "/ta/booking/lookup",
          "/en/booking/success",
          "/ta/booking/success",
          "/en/booking/cancelled",
          "/ta/booking/cancelled",
        ],
      },
    ],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    host: CANONICAL_HOST,
  };
}
