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
  alt: "Comfortable Rooms at Sri Sakthi Lodge, Kanyakumari",
  type: "image/jpeg",
};

export const DEFAULT_THUMBNAIL_IMAGE = {
  url: "/images/preview-room-square.jpg",
  width: 800,
  height: 800,
  alt: "Comfortable Room at Sri Sakthi Lodge, Kanyakumari",
  type: "image/jpeg",
};

export const DEFAULT_PREVIEW_IMAGES = [
  `${CANONICAL_ORIGIN}/og-default.jpg`,
  `${CANONICAL_ORIGIN}/images/preview-room-4x3.jpg`,
  `${CANONICAL_ORIGIN}/images/preview-room-square.jpg`,
];

export const SITE_ICONS = {
  icon: [
    { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
    { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
  ],
  shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
  apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
};

export const TWITTER_CONFIG = {
  card: "summary_large_image",
  site: "@srisakthilodge",
  creator: "@srisakthilodge",
};
