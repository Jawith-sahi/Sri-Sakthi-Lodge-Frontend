import { BUSINESS_CONFIG } from "../config/business.config";
import { buildAbsoluteUrl } from "../metadata/canonical.builder";
import { pick } from "@/lib/utils/localize";

/**
 * Builds Schema.org/TouristAttraction and Place schema.
 *
 * @param {Object} options
 * @param {string} options.locale
 * @param {Object} options.attraction
 * @returns {Object}
 */
export function buildTouristAttractionSchema({ locale = "en", attraction }) {
  if (!attraction) return null;
  const name = pick(attraction.name, locale);
  const description = pick(attraction.description, locale) || "";
  const pageUrl = buildAbsoluteUrl(locale, `/attractions/${attraction.slug}`);

  const imageUrl = attraction.imageUrl
    ? attraction.imageUrl.startsWith("http")
      ? attraction.imageUrl
      : `${BUSINESS_CONFIG.url}${attraction.imageUrl}`
    : BUSINESS_CONFIG.image;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["TouristAttraction", "Place"],
    "@id": `${pageUrl}#attraction`,
    name,
    description,
    url: pageUrl,
    image: imageUrl,
    isAccessibleForFree: true,
    touristType: ["Family", "Leisure", "Culture"],
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: "Kanyakumari District, Tamil Nadu",
    },
    nearbyLodge: {
      "@type": "LodgingBusiness",
      "@id": `${BUSINESS_CONFIG.url}/#lodging`,
      name: BUSINESS_CONFIG.brandName,
      url: buildAbsoluteUrl(locale, "/"),
    },
  };

  return cleanUndefined(schema);
}

function cleanUndefined(obj) {
  return JSON.parse(JSON.stringify(obj));
}
