import { BUSINESS_CONFIG } from "../config/business.config";
import { buildAbsoluteUrl } from "../metadata/canonical.builder";

/**
 * Builds Schema.org/ImageGallery schema for the hotel photo gallery.
 *
 * @param {string} locale
 * @param {Array<Object>} items
 * @returns {Object}
 */
export function buildImageGallerySchema(locale = "en", items = []) {
  const galleryUrl = buildAbsoluteUrl(locale, "/gallery");
  const images = (items || [])
    .filter((it) => it.url)
    .map((it) => ({
      "@type": "ImageObject",
      contentUrl: it.url.startsWith("http") ? it.url : `${BUSINESS_CONFIG.url}${it.url}`,
      name: it.title?.en || it.title || "Sri Sakthi Lodge Gallery",
      description: it.alt?.en || it.alt || "Sri Sakthi Lodge photo",
    }));

  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${galleryUrl}#gallery`,
    name: `Photo Gallery - ${BUSINESS_CONFIG.brandName}`,
    url: galleryUrl,
    description: "Browse interior, exterior, suite room, and bathroom photos of Sri Sakthi Lodge.",
    provider: {
      "@type": "LodgingBusiness",
      "@id": `${BUSINESS_CONFIG.url}/#lodging`,
      name: BUSINESS_CONFIG.brandName,
    },
    image: images,
  };
}
