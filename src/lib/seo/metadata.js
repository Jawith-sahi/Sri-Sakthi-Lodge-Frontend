import { buildAbsoluteUrl, buildLanguageAlternates, cleanPath } from "@/seo/metadata/canonical.builder";
import { createPageMetadata } from "@/seo/metadata/metadata.builder";
import { CANONICAL_ORIGIN } from "@/seo/config/site.config";

/**
 * Backward-compatible wrapper for absoluteUrl.
 * Fixes double-slash bugs when single argument or concatenated paths are passed.
 * @param {string} locale
 * @param {string} [path='/']
 * @returns {string}
 */
export function absoluteUrl(locale, path = "/") {
  // If only one argument is provided (e.g. "/sitemap.xml" or "/en/about")
  if (!path || path === "/") {
    if (typeof locale === "string" && (locale.startsWith("/") || locale.includes("/"))) {
      const cleaned = cleanPath(locale);
      return `${CANONICAL_ORIGIN}${cleaned.startsWith("/") ? cleaned : `/${cleaned}`}`;
    }
  }
  return buildAbsoluteUrl(locale, path);
}

/**
 * Backward-compatible hreflang alternates builder.
 * @param {string} [path='/']
 * @returns {Record<string, string>}
 */
export function languageAlternates(path = "/") {
  return buildLanguageAlternates(path);
}

/**
 * Reusable metadata builder proxying to enterprise createPageMetadata.
 */
export function buildMetadata({ locale, path = "/", title, description, image, noindex = false, type = "website" }) {
  return createPageMetadata({
    locale,
    path,
    title,
    description,
    image,
    noindex,
    type,
  });
}
