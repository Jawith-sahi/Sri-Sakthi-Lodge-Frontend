/**
 * Centralized Site-wide SEO Configuration
 * Production domain: https://srisakthilodge.com
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")
    : "https://srisakthilodge.com";

export const CANONICAL_HOST = "srisakthilodge.com";
export const CANONICAL_ORIGIN = "https://srisakthilodge.com";

export const SUPPORTED_LOCALES = ["en", "ta"];
export const DEFAULT_LOCALE = "en";

export const OG_LOCALES = {
  en: "en_IN",
  ta: "ta_IN",
};

export const DEFAULT_OG_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "Sri Sakthi Lodge - Premium Accommodations in Kanyakumari",
  type: "image/jpeg",
};

export const TWITTER_CONFIG = {
  card: "summary_large_image",
  site: "@srisakthilodge",
  creator: "@srisakthilodge",
};
