import { BUSINESS_CONFIG } from "../config/business.config";
import { CANONICAL_ORIGIN } from "../config/site.config";

/**
 * Builds Schema.org/WebSite with Google Sitelinks SearchAction.
 * @param {string} locale
 * @returns {Object}
 */
export function buildWebSiteSchema(locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${CANONICAL_ORIGIN}/#website`,
    name: BUSINESS_CONFIG.brandName,
    alternateName: "Sri Sakthi Lodge Kanyakumari",
    url: `${CANONICAL_ORIGIN}/${locale}`,
    inLanguage: [locale, "en", "ta"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${CANONICAL_ORIGIN}/${locale}/rooms?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Builds Schema.org/Organization with ContactPoint.
 * @returns {Object}
 */
export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${CANONICAL_ORIGIN}/#organization`,
    name: BUSINESS_CONFIG.legalName,
    url: CANONICAL_ORIGIN,
    logo: BUSINESS_CONFIG.logo,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: BUSINESS_CONFIG.primaryPhone,
        contactType: "reservations",
        areaServed: "IN",
        availableLanguage: ["English", "Tamil"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_CONFIG.address.streetAddress,
      addressLocality: BUSINESS_CONFIG.address.addressLocality,
      addressRegion: BUSINESS_CONFIG.address.addressRegion,
      postalCode: BUSINESS_CONFIG.address.postalCode,
      addressCountry: BUSINESS_CONFIG.address.addressCountry,
    },
    sameAs: BUSINESS_CONFIG.sameAs,
  };
}
