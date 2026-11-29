// =====================================================================
// SRI SAKTHI LODGE - single source of truth for business facts.
//
// Rules:
//  * Never add a price, size, distance, rating, statistic or opening time that the
//    client has not confirmed. Missing information => leave it null / empty.
//  * Anything not yet confirmed carries `// TODO(verify)` and `verified: false`.
//    Unverified values are NOT published as final facts by the UI.
//  * Later these values can be served by the CMS/API (see Admin > Content).
// =====================================================================

import { env } from "@/config/environment";

export const lodge = {
  name: "Sri Sakthi Lodge",
  shortName: "Sri Sakthi",

  // --- Address -------------------------------------------------------
  address: {
    line1: "Friday Market Junction, towards kurunthancodu Road",
    district: "Kanyakumari District",
    state: "Tamil Nadu",
    country: "India",
    countryCode: "IN",
    postalCode: "629203",
    postalCodeVerified: true,
    verified: true,
  },

  // --- Phones --------------------------------------------------------
  // Only COMPLETE numbers are ever displayed or linked. `digits` must be 10 digits (Indian mobile).
  phones: [
    {
      name: "Raja",
      digits: "7200074204",
      verified: true,
      primary: true,
    },
    {
      name: "M. Radhakrishnan",
      digits: "9489355450",
      verified: true,
      primary: false,
    },
  ],
  // WhatsApp is configured with NEXT_PUBLIC_WHATSAPP_NUMBER and defaults to confirmed lodge number.
  whatsappNumber: env.whatsappNumber || "919497579047",
  email: "contactsslodge@gmail.com",

  // --- Location ------------------------------------------------------
  mapsUrl: "https://www.google.com/maps?ll=8.15175,77.33625&z=17&t=h&hl=en&gl=IN&mapclient=embed",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1974.7!2d77.3362452!3d8.151758!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOMKwMDknMDYuMyJOIDc3wrAyMCcxMC41IkU!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  geo: {
    latitude: 8.15175,
    longitude: 77.33625,
  },

  // --- Times ---------------------------------------------------------
  checkIn: { time: "12:00", label: "12:00 noon", verified: true },
  // TODO(verify): client notes say both 12:00 noon and 11:00 AM for check-out. Not published as final.
  checkOut: { time: "12:00", label: "12:00 noon", verified: false },

  // Late check-out (client-confirmed rule). Subject to availability, never guaranteed.
  lateCheckout: {
    verified: true,
    bands: [
      { from: "11:00", to: "13:00", kind: "free" },
      { from: "13:00", to: "17:00", kind: "percentUpTo", percent: 30 },
      { from: "17:00", to: null, kind: "percent", percent: 100 },
    ],
  },

  // --- Amenities (confirmed so far). Keys are translated in messages ("amenities.*") ---------
  amenities: [
    { key: "wifi", icon: "Wifi", verified: true },
    // Parking is opposite the property, ~200 m away. Worded so guests do not assume on-site parking.
    { key: "parking", icon: "Car", verified: true },
    // TODO(verify): whether the complimentary breakfast (8:00-10:00 AM) applies to ALL bookings.
    {
      key: "breakfast",
      icon: "Coffee",
      verified: false,
      hours: "8:00 AM - 10:00 AM",
    },
  ],

  // --- Room categories (names only). Counts, prices and occupancy ALWAYS come from the API. -----
  // NOTE: client notes mention 17 rooms but the categories add up to 21 - do NOT show any fixed total.
  roomCategories: [
    "Single Bed",
    "Double Bed",
    "Three Bed",
    "Five Bed",
    "Standard A/C",
    "Deluxe A/C",
    "A/C Suite",
  ],

  // --- Payments accepted ---------------------------------------------
  // Gateway fees are borne separately by the client.
  paymentMethods: ["phonepe", "cash", "online"],

  // --- UPI Payment ---------------------------------------------------
  // UPI ID for advance payments. Used in the booking UPI panel.
  // TODO(verify): confirm the UPI ID with the client before going live.
  upiId: "srisakthi@ybl", // TODO(verify): replace with actual UPI ID
  upiName: "Sri Sakthi Lodge",

  // --- Rules ----------------------------------------------------------
  rules: ["noLiquor", "damageLiability"],

  // --- Nearby places (names only; NO distances or travel times) ------------------------------
  // Used as a fallback when the Attractions API has no published entries.
  defaultAttractions: [
    { slug: "kanyakumari-sunrise", key: "sunrise", category: "viewpoint" },
    {
      slug: "vivekananda-rock-memorial",
      key: "vivekananda",
      category: "monument",
    },
    {
      slug: "thiruvalluvar-statue",
      key: "thiruvalluvar",
      category: "monument",
    },
    { slug: "local-temples", key: "temples", category: "temple" },
    { slug: "beaches", key: "beaches", category: "beach" },
  ],

  // Booking form limits (UI only - the backend enforces real limits)
  limits: {
    maxAdults: 10,
    maxChildren: 6,
    maxRooms: 5,
    maxNights: 30,
  },

  // Default SEO values, overridable from the CMS
  seo: {
    titleDefault: "Sri Sakthi Lodge | Lodge in Kanyakumari",
  },
};

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------

export const isCompletePhone = (phone) =>
  Boolean(phone && /^\d{10}$/.test(phone.digits || ""));

/** Complete phone numbers only, primary first. Accepts optional CMS content to support dynamic admin editing. */
export function getPublicPhones(content) {
  const dynamicPhones = content?.contact?.phones;
  if (Array.isArray(dynamicPhones) && dynamicPhones.length > 0) {
    const valid = dynamicPhones
      .filter((p) => p && /^\d{10}$/.test(p.digits || ""))
      .sort((a, b) => Number(b.primary) - Number(a.primary))
      .map((p) => ({
        ...p,
        display: `${p.digits.slice(0, 5)} ${p.digits.slice(5)}`,
        tel: `+91${p.digits}`,
      }));
    if (valid.length > 0) return valid;
  }
  return lodge.phones
    .filter(isCompletePhone)
    .sort((a, b) => Number(b.primary) - Number(a.primary))
    .map((p) => ({
      ...p,
      display: `${p.digits.slice(0, 5)} ${p.digits.slice(5)}`,
      tel: `+91${p.digits}`,
    }));
}

export function getPrimaryPhone(content) {
  return getPublicPhones(content)[0] || null;
}

export function getLodgeEmail(content) {
  return content?.contact?.email?.trim() || lodge.email || "contactsslodge@gmail.com";
}

/** Formatted WhatsApp number for display (e.g. "94975 79047") */
export function getWhatsAppDisplay(content) {
  const num = content?.contact?.whatsappNumber || lodge.whatsappNumber;
  if (!num) return null;
  const digits = String(num).replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) {
    const local = digits.slice(2);
    return `${local.slice(0, 5)} ${local.slice(5)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return num;
}

/** WhatsApp link (digits in international format) or null when not configured. Accepts (message, content) or (content, message). */
export function getWhatsAppUrl(arg1, arg2) {
  let message = "";
  let content = null;
  if (typeof arg1 === "string") {
    message = arg1;
    content = arg2;
  } else if (arg1 && typeof arg1 === "object") {
    content = arg1;
    message = typeof arg2 === "string" ? arg2 : "";
  }
  const raw = content?.contact?.whatsappNumber || lodge.whatsappNumber;
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, "");
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${formatted}${text}`;
}

/** URL to navigate to the exact Google Maps location */
export function getDirectionsUrl(content) {
  return content?.contact?.mapsUrl?.trim() || lodge.mapsUrl || "https://www.google.com/maps?ll=8.15175,77.33625&z=17&t=h&hl=en&gl=IN&mapclient=embed";
}

/** Address as one line. The PIN is only included once verified. */
export function getAddressLine(content) {
  const cAddr = content?.contact?.address;
  if (cAddr && (cAddr.line1 || cAddr.district)) {
    const parts = [cAddr.line1, cAddr.district, cAddr.state, cAddr.postalCode];
    return parts.filter(Boolean).join(", ");
  }
  const a = lodge.address;
  const parts = [a.line1, a.district, a.state];
  if (a.postalCodeVerified) parts.push(a.postalCode);
  return parts.filter(Boolean).join(", ");
}

/** Only return a Google Maps URL when it looks like a real one. */
export function getValidMapsUrl(url = lodge.mapsUrl) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const ok =
      /(^|\.)google\.[a-z.]+$/i.test(u.hostname) ||
      u.hostname === "maps.app.goo.gl" ||
      u.hostname === "goo.gl";
    return ok && u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
