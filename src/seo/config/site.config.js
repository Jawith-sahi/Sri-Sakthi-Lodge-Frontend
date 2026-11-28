/**
 * Centralized Site-wide SEO Configuration
 * Dynamic domain: respects NEXT_PUBLIC_SITE_URL (defaults to active vercel.app domain)
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")
    : "https://sri-sakthi-lodge-frontend.vercel.app";

export const CANONICAL_ORIGIN = SITE_URL;
export const CANONICAL_HOST = (() => {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return "sri-sakthi-lodge-frontend.vercel.app";
  }
})();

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
