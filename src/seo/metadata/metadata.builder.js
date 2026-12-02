import { CANONICAL_ORIGIN, DEFAULT_OG_IMAGE, DEFAULT_THUMBNAIL_IMAGE, OG_LOCALES, TWITTER_CONFIG } from "../config/site.config";
import { BUSINESS_CONFIG } from "../config/business.config";
import { SEO_DEFAULTS } from "../config/seo.defaults";
import { buildAbsoluteUrl, buildLanguageAlternates, cleanPath } from "./canonical.builder.js";

/**
 * Centralized Enterprise Page Metadata Factory for Next.js App Router.
 * Generates canonical, Open Graph, Twitter cards, hreflang alternates, and Googlebot directives.
 *
 * @param {Object} options
 * @param {string} options.locale - 'en' | 'ta'
 * @param {string} [options.path='/'] - Route path like '/rooms' or '/about'
 * @param {string|{absolute: string, default?: string}} options.title - Page title
 * @param {string} [options.description] - Meta description (150-160 chars)
 * @param {string[]} [options.keywords] - Contextual target keywords
 * @param {string|{url: string, width?: number, height?: number, alt?: string, type?: string}} [options.image] - Custom OG image
 * @param {boolean} [options.noindex=false] - When true, emit strict noindex, nofollow
 * @param {string} [options.type='website'] - OpenGraph type: 'website' | 'article'
 * @param {string} [options.publishedTime] - Article published time ISO string
 * @param {string} [options.modifiedTime] - Article modified time ISO string
 * @returns {import('next').Metadata}
 */
export function createPageMetadata({
  locale = "en",
  path = "/",
  title,
  description,
  keywords,
  image,
  noindex = false,
  type = "website",
  publishedTime,
  modifiedTime,
}) {
  const defaults = SEO_DEFAULTS[locale] || SEO_DEFAULTS.en;
  const canonicalUrl = buildAbsoluteUrl(locale, path);
  const alternates = buildLanguageAlternates(path);

  // Determine Title String
  const plainTitle = typeof title === "string" ? title : title?.absolute || title?.default || defaults.defaultTitle;
  const metaTitle = typeof title === "object" ? title : plainTitle;
  const metaDescription = description || defaults.defaultDescription;
  const metaKeywords = keywords || defaults.keywords;

  // Resolve Open Graph Image(s)
  let ogImages;
  let thumbnailUrl;
  if (!image) {
    ogImages = [
      {
        ...DEFAULT_OG_IMAGE,
        url: `${CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE.url}`,
      },
      {
        ...DEFAULT_THUMBNAIL_IMAGE,
        url: `${CANONICAL_ORIGIN}${DEFAULT_THUMBNAIL_IMAGE.url}`,
      },
    ];
    thumbnailUrl = `${CANONICAL_ORIGIN}${DEFAULT_THUMBNAIL_IMAGE.url}`;
  } else if (typeof image === "string") {
    const fullUrl = image.startsWith("http") ? image : `${CANONICAL_ORIGIN}${cleanPath(image)}`;
    ogImages = [
      {
        url: fullUrl,
        width: 1200,
        height: 630,
        alt: plainTitle,
        type: image.endsWith(".png") ? "image/png" : "image/jpeg",
      },
    ];
    thumbnailUrl = fullUrl;
  } else {
    const fullUrl = image.url.startsWith("http") ? image.url : `${CANONICAL_ORIGIN}${cleanPath(image.url)}`;
    ogImages = [
      {
        url: fullUrl,
        width: image.width || 1200,
        height: image.height || 630,
        alt: image.alt || plainTitle,
        type: image.type || "image/jpeg",
      },
    ];
    thumbnailUrl = fullUrl;
  }

  const ogLocale = OG_LOCALES[locale] || "en_IN";
  const alternateOgLocales = Object.entries(OG_LOCALES)
    .filter(([loc]) => loc !== locale)
    .map(([, og]) => og);

  return {
    metadataBase: new URL(CANONICAL_ORIGIN),
    title: metaTitle,
    description: metaDescription,
    keywords: metaKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages: alternates,
    },
    other: {
      thumbnail: thumbnailUrl,
    },
    openGraph: {
      title: plainTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: BUSINESS_CONFIG.brandName,
      locale: ogLocale,
      alternateLocale: alternateOgLocales,
      type,
      images: ogImages,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: TWITTER_CONFIG.card,
      site: TWITTER_CONFIG.site,
      creator: TWITTER_CONFIG.creator,
      title: plainTitle,
      description: metaDescription,
      images: [ogImages[0].url],
    },
    robots: noindex
      ? {
          index: false,
          follow: false,
          noarchive: true,
          nosnippet: true,
          googleBot: {
            index: false,
            follow: false,
            noarchive: true,
            nosnippet: true,
          },
        }
      : {
          index: true,
          follow: true,
          nocache: false,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}
