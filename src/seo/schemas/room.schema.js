import { BUSINESS_CONFIG } from "../config/business.config";
import { buildAbsoluteUrl } from "../metadata/canonical.builder";
import { pick } from "@/lib/utils/localize";

/**
 * Builds Schema.org/HotelRoom with Offer details.
 *
 * @param {Object} options
 * @param {string} options.locale
 * @param {Object} options.room
 * @returns {Object}
 */
export function buildHotelRoomSchema({ locale = "en", room }) {
  if (!room) return null;
  const name = pick(room.name, locale);
  const description = pick(room.description, locale) || pick(room.shortDescription, locale) || "";
  const roomUrl = buildAbsoluteUrl(locale, `/rooms/${room.slug}`);

  const images = (room.images || [])
    .map((img) => (img?.url?.startsWith("http") ? img.url : `${BUSINESS_CONFIG.url}${img?.url}`))
    .filter(Boolean);

  const price = Number(room.startingPrice);
  const hasPrice = Number.isFinite(price) && price > 0;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["HotelRoom", "Product"],
    "@id": `${roomUrl}#room`,
    name: `${name} - ${BUSINESS_CONFIG.brandName}`,
    url: roomUrl,
    description,
    image: images.length > 0 ? images : [BUSINESS_CONFIG.image],
    containedInPlace: {
      "@type": "LodgingBusiness",
      "@id": `${BUSINESS_CONFIG.url}/#lodging`,
      name: BUSINESS_CONFIG.brandName,
    },
    occupancy: room.maxOccupancy
      ? {
          "@type": "QuantitativeValue",
          maxValue: Number(room.maxOccupancy),
          unitText: "Guests",
        }
      : undefined,
    amenityFeature: (room.amenities || []).map((am) => ({
      "@type": "LocationFeatureSpecification",
      name: typeof am === "string" ? am : pick(am?.label, locale) || am?.key,
      value: true,
    })),
  };

  if (hasPrice) {
    schema.offers = {
      "@type": "Offer",
      price: price,
      priceCurrency: room.currency || "INR",
      availability: "https://schema.org/InStock",
      validFrom: new Date().toISOString().split("T")[0],
      url: roomUrl,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: price,
        priceCurrency: room.currency || "INR",
        unitText: "Per Night",
      },
    };
  }

  return cleanUndefined(schema);
}

function cleanUndefined(obj) {
  return JSON.parse(JSON.stringify(obj));
}
