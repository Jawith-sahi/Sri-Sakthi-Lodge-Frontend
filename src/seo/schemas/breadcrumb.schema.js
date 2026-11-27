import { buildAbsoluteUrl } from "../metadata/canonical.builder";

/**
 * Generates an Enterprise Schema.org BreadcrumbList.
 *
 * @param {string} locale
 * @param {Array<{name: string, path: string}>} items
 * @returns {Object}
 */
export function buildBreadcrumbSchema(locale = "en", items = []) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildAbsoluteUrl(locale, item.path),
    })),
  };
}
