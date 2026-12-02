import { lodge, getPublicPhones, getPrimaryPhone, getAddressLine } from "@/config/lodge";
import { CANONICAL_ORIGIN, DEFAULT_PREVIEW_IMAGES } from "./site.config";

/**
 * Enterprise Business Identity Configuration for Local SEO & Schema.org
 */
export const BUSINESS_CONFIG = {
  legalName: "Sri Sakthi Lodge",
  brandName: "Sri Sakthi Lodge",
  alternateNames: ["Sri Sakthi Lodge Kanyakumari", "ஸ்ரீ சக்தி லாட்ஜ்"],
  description:
    "Premium, hygienic and comfortable accommodation with A/C and Non-A/C rooms, 24/7 room service, and secure parking in Kanyakumari District, Tamil Nadu.",
  url: CANONICAL_ORIGIN,
  logo: `${CANONICAL_ORIGIN}/icon-512.png`,
  image: DEFAULT_PREVIEW_IMAGES,
  
  // Strict NAP (Name, Address, Phone)
  address: {
    streetAddress: lodge.address.line1,
    addressLocality: "Friday Market Junction, Kurunthancodu Road",
    addressRegion: "Tamil Nadu",
    postalCode: lodge.address.postalCode,
    addressCountry: "IN",
  },
  
  geo: {
    latitude: lodge.geo.latitude,
    longitude: lodge.geo.longitude,
  },
  
  // Verified Primary Phones
  telephones: getPublicPhones()
    .filter((p) => p.verified)
    .map((p) => `+91${p.digits}`),
  
  primaryPhone: getPrimaryPhone()?.tel || "+917200074204",
  email: lodge.email || "contactsslodge@gmail.com",
  whatsappNumber: lodge.whatsappNumber,
  
  // Operating Details
  checkinTime: "12:00:00+05:30",
  checkoutTime: "11:00:00+05:30",
  priceRange: "₹900 - ₹2500",
  currenciesAccepted: "INR",
  paymentAccepted: "Cash, Credit Card, UPI, Net Banking",
  
  // Official Links & Maps
  hasMap: lodge.mapsUrl,
  sameAs: [
    "https://maps.google.com/?cid=srisakthilodge",
  ],
  
  amenities: [
    "Air Conditioning",
    "Free Wi-Fi",
    "24/7 Power Backup",
    "Room Service",
    "Hot Water",
    "Free Parking",
    "Housekeeping",
    "CCTV Security",
  ],
};
