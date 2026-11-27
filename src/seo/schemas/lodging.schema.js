import { BUSINESS_CONFIG } from "../config/business.config";
import { buildAbsoluteUrl } from "../metadata/canonical.builder";

/**
 * Builds Schema.org/LodgingBusiness (and Hotel) JSON-LD payload.
 *
 * @param {Object} options
 * @param {string} options.locale
 * @param {string} [options.description]
 * @param {string} [options.image]
 * @param {Array<Object>} [options.reviews=[]]
 * @returns {Object} Schema.org LodgingBusiness
 */
export function buildLodgingBusinessSchema({ locale = "en", description, image, reviews = [] }) {
  const approvedRatings = reviews
    .map((r) => Number(r.rating))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);

  const schema = {
    "@context": "https://schema.org",
    "@type": ["LodgingBusiness", "Hotel", "BedAndBreakfast"],
    "@id": `${BUSINESS_CONFIG.url}/#lodging`,
    name: BUSINESS_CONFIG.brandName,
    alternateName: BUSINESS_CONFIG.alternateNames,
    url: buildAbsoluteUrl(locale, "/"),
    description: description || BUSINESS_CONFIG.description,
    image: image || BUSINESS_CONFIG.image,
    logo: {
      "@type": "ImageObject",
      url: BUSINESS_CONFIG.logo,
      width: 512,
      height: 512,
    },
    telephone: BUSINESS_CONFIG.telephones,
    email: BUSINESS_CONFIG.email,
    priceRange: BUSINESS_CONFIG.priceRange,
    currenciesAccepted: BUSINESS_CONFIG.currenciesAccepted,
    paymentAccepted: BUSINESS_CONFIG.paymentAccepted,
    checkinTime: BUSINESS_CONFIG.checkinTime,
    checkoutTime: BUSINESS_CONFIG.checkoutTime,
    hasMap: BUSINESS_CONFIG.hasMap,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_CONFIG.address.streetAddress,
      addressLocality: BUSINESS_CONFIG.address.addressLocality,
      addressRegion: BUSINESS_CONFIG.address.addressRegion,
      postalCode: BUSINESS_CONFIG.address.postalCode,
      addressCountry: BUSINESS_CONFIG.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BUSINESS_CONFIG.geo.latitude,
      longitude: BUSINESS_CONFIG.geo.longitude,
    },
    amenityFeature: BUSINESS_CONFIG.amenities.map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    sameAs: BUSINESS_CONFIG.sameAs,
  };

  if (approvedRatings.length > 0) {
    const sum = approvedRatings.reduce((acc, curr) => acc + curr, 0);
    const avg = Number((sum / approvedRatings.length).toFixed(1));
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg,
      reviewCount: approvedRatings.length,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return cleanUndefined(schema);
}

function cleanUndefined(obj) {
  return JSON.parse(JSON.stringify(obj));
}
