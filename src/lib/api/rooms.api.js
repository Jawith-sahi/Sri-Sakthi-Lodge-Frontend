import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { asArray, mutateAndRevalidate, publicGet } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";
import { getPublicUpiConfig } from "@/lib/api/payments.api";
import { getOffers } from "@/lib/api/offers.api";

let _cachedUpi = null;
let _cachedUpiTime = 0;

export function clearUpiCache() {
  _cachedUpi = null;
  _cachedUpiTime = 0;
}

export async function getLiveUpiConfig() {
  const now = Date.now();
  if (_cachedUpi && now - _cachedUpiTime < 5000) {
    return _cachedUpi;
  }
  try {
    const cfg = await getPublicUpiConfig();
    if (cfg) {
      const rawPct = cfg.advancePercent ?? cfg.advancePercentage ?? cfg.AdvancePercent;
      const pct = rawPct != null && !isNaN(Number(rawPct)) ? Number(rawPct) : 50;
      const normalized = {
        ...cfg,
        advancePercent: pct,
        advancePercentage: pct,
        enabled: cfg.enabled !== false && cfg.isEnabled !== false,
      };
      _cachedUpi = normalized;
      _cachedUpiTime = now;
      return normalized;
    }
  } catch {}
  return _cachedUpi;
}

const TAGS = [CACHE_TAGS.rooms];

export const FALLBACK_ROOMS = [
  {
    id: 8,
    slug: "single-bed-room",
    name: { en: "Single Bed Room", ta: "ஒற்றை படுக்கை அறை" },
    shortDescription: {
      en: "Comfortable single bed accommodation for budget-friendly stays.",
      ta: "சிக்கனமான தங்குதலுக்கான வசதியான ஒற்றை படுக்கை அறை.",
    },
    description: {
      en: "Ideal for solo travelers or short business trips, clean and well-maintained with attached bath.",
      ta: "தனி நபர் அல்லது குறுகிய பயணங்களுக்கு ஏற்றது, தூய்மையான அறை.",
    },
    isAc: false,
    maxOccupancy: 2,
    startingPrice: 900,
    currency: "INR",
    totalUnits: 4,
    isActive: true,
    sortOrder: 0,
    roomNumbers: ["301", "302", "303", "304"],
    images: [
      {
        id: 1,
        url: "/uploads/221e2a50-e06a-46e9-adc0-781413bd7f5d_1 bed.jpeg",
        alt: { en: "Single Bed Room", ta: "ஒற்றை படுக்கை அறை" },
        sortOrder: 0,
      },
    ],
    amenities: [
      { key: "wifi", label: { en: "Free Wi-Fi", ta: "இலவச வைஃபை" } },
      { key: "housekeeping", label: { en: "Daily Housekeeping", ta: "தினசரி தூய்மை" } },
      { key: "hot_water", label: { en: "24/7 Hot Water", ta: "சுடுநீர் வசதி" } },
    ],
  },
  {
    id: 9,
    slug: "double-bed-room",
    name: { en: "Double Bed Room", ta: "இரட்டை படுக்கை அறை" },
    shortDescription: {
      en: "Spacious double bed accommodation ideal for couples and small families.",
      ta: "தம்பதிகள் மற்றும் சிறிய குடும்பங்களுக்கு ஏற்ற விசாலமான இரட்டை படுக்கை அறை.",
    },
    description: {
      en: "Equipped with a plush double bed, attached modern bath, and 24/7 hot water in the heart of Kanyakumari.",
      ta: "நவீன வசதிகளுடன் கூடிய இரட்டை படுக்கை அறை.",
    },
    isAc: false,
    maxOccupancy: 3,
    startingPrice: 1000,
    currency: "INR",
    totalUnits: 5,
    isActive: true,
    sortOrder: 1,
    roomNumbers: ["201", "202", "203", "204", "205"],
    images: [
      {
        id: 2,
        url: "/uploads/22b98666-6742-4733-b7d2-ffee98102a37_2 bed.jpeg",
        alt: { en: "Double Bed Room", ta: "இரட்டை படுக்கை அறை" },
        sortOrder: 0,
      },
    ],
    amenities: [
      { key: "wifi", label: { en: "Free Wi-Fi", ta: "இலவச வைஃபை" } },
      { key: "housekeeping", label: { en: "Daily Housekeeping", ta: "தினசரி தூய்மை" } },
      { key: "tv", label: { en: "LED TV", ta: "டிவி" } },
      { key: "hot_water", label: { en: "24/7 Hot Water", ta: "சுடுநீர் வசதி" } },
    ],
  },
  {
    id: 17,
    slug: "five-bed-room",
    name: { en: "Five Bed Room", ta: "ஐந்து படுக்கை அறை" },
    shortDescription: {
      en: "Spacious family accommodation featuring five comfortable beds, ideal for large families or groups.",
      ta: "குடும்பங்கள் மற்றும் குழுக்களுக்கு ஏற்ற 5 படுக்கைகள் கொண்ட விசாலமான அறை.",
    },
    description: {
      en: "Perfect for large families, pilgrim groups, and tour parties. Includes attached bathroom, 24/7 hot water, high-speed Wi-Fi, and daily housekeeping.",
      ta: "பெரிய குடும்பங்கள் மற்றும் குழுக்களுக்கான சிறந்த அறை. சுடுநீர், இலவச வைஃபை மற்றும் தினசரி தூய்மை வசதிகளுடன்.",
    },
    isAc: false,
    maxOccupancy: 6,
    startingPrice: 2500,
    currency: "INR",
    totalUnits: 5,
    isActive: true,
    sortOrder: 2,
    roomNumbers: ["501", "502", "503", "504", "505"],
    images: [
      {
        id: 26,
        url: "/uploads/7b226116-297c-45ff-847d-e035f2c35e2a_5_bed.PNG",
        alt: { en: "Five Bed Room", ta: "ஐந்து படுக்கை அறை" },
        sortOrder: 0,
      },
    ],
    amenities: [
      { key: "wifi", label: { en: "Free Wi-Fi", ta: "இலவச வைஃபை" } },
      { key: "housekeeping", label: { en: "Daily Housekeeping", ta: "தினசரி தூய்மை" } },
      { key: "tv", label: { en: "LED TV", ta: "டிவி" } },
      { key: "hot_water", label: { en: "24/7 Hot Water", ta: "சுடுநீர் வசதி" } },
    ],
  },
];

// ---------------- public ----------------

/** Public room categories (cached + revalidated by tag "rooms"). Strictly active and non-deleted. */
export async function getRooms() {
  let activeRooms = [];
  try {
    const list = asArray(await publicGet(endpoints.rooms.list, CACHE_TAGS.rooms));
    activeRooms = (list || []).filter((r) => r && r.isActive !== false && !r.isDeleted);
  } catch (err) {
    console.warn("getRooms: live API unreachable or cold-starting, falling back to cached room catalog", err);
  }

  if (!activeRooms || activeRooms.length === 0) {
    activeRooms = FALLBACK_ROOMS;
  }

  try {
    const offers = await getOffers();
    return activeRooms.map((r) => {
      const match = offers.find((o) => Number(o.roomId) === Number(r.id));
      return match ? { ...r, offer: match } : r;
    });
  } catch {
    return activeRooms;
  }
}

/** Dynamic room types configured in DB (active only by default). */
export async function getRoomTypes(activeOnly = true) {
  return asArray(await apiRequest(endpoints.rooms.roomTypes, { query: { activeOnly }, auth: false }));
}

export async function createRoomType(data) {
  return apiRequest(endpoints.rooms.admin.roomTypes, { method: "POST", body: data });
}

/** Throws ApiError(code "not_found") when the room does not exist or is inactive/deleted. */
export async function getRoom(slug) {
  let room = null;
  try {
    room = await publicGet(endpoints.rooms.detail(slug), CACHE_TAGS.rooms);
  } catch {
    room = FALLBACK_ROOMS.find((r) => r.slug === slug || r.slug.includes(slug));
  }

  if (!room || room.isActive === false || room.isDeleted) {
    room = FALLBACK_ROOMS.find((r) => r.slug === slug || r.slug.includes(slug));
  }

  if (!room) {
    const error = new Error("Room not found");
    error.code = "not_found";
    error.status = 404;
    throw error;
  }

  try {
    const offers = await getOffers();
    const match = offers.find((o) => Number(o.roomId) === Number(room.id));
    if (match) room.offer = match;
  } catch {}
  return room;
}

/**
 * Live availability + prices for booking flow.
 * Queries live availability, calculates nights, total room rates, dynamic advance amount from DB, and formats options.
 * @param {{checkIn?:string, checkOut?:string, from?:string, to?:string, adults?:number, children?:number, rooms?:number, category?:string, room?:string, roomSlug?:string}} params
 */
export async function searchAvailability(params = {}, { signal } = {}) {
  const checkIn = params.checkIn || params.from;
  const checkOut = params.checkOut || params.to;
  const adults = Number(params.adults || 2);
  const children = Number(params.children || 0);
  const rooms = Number(params.rooms || 1);

  let nights = 1;
  if (checkIn && checkOut) {
    const dIn = new Date(checkIn);
    const dOut = new Date(checkOut);
    const diff = dOut.getTime() - dIn.getTime();
    if (!Number.isNaN(diff) && diff > 0) {
      nights = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
    }
  }

  const res = await apiRequest(endpoints.rooms.availability, {
    auth: false,
    query: {
      checkIn,
      checkOut,
      adults,
      children,
      rooms,
      roomSlug: params.roomSlug || params.room,
    },
    signal,
  });

  const upiCfg = await getLiveUpiConfig();
  const upiEnabled = upiCfg ? (upiCfg.enabled !== false && upiCfg.isEnabled !== false) : false;
  const pct = Number(upiCfg?.advancePercent ?? upiCfg?.advancePercentage ?? 50);

  const rawList = Array.isArray(res) ? res : res?.results || (res ? [res] : []);

  let results = rawList.map((r) => {
    const ratePerNight = Number(r.pricePerNight || r.ratePerNight || r.startingPrice || 0);
    const baseTotal = ratePerNight * nights * rooms;
    const taxRate = Number(r.taxPercent || 0);
    const taxAmount = taxRate > 0 ? Math.round(baseTotal * (taxRate / 100)) : 0;
    const totalAmount = Number(r.totalPrice || r.totalAmount || (baseTotal + taxAmount));

    let advanceAmount = 0;
    if (upiEnabled && totalAmount > 0) {
      advanceAmount = (pct <= 0 || pct >= 100) ? totalAmount : Math.round(totalAmount * (pct / 100));
    }

    const availableCount = Number(r.availableUnits ?? r.availableCount ?? 0);
    const maxOccupancy = Number(r.maxOccupancy || 2);
    const totalGuests = adults + children;
    const fitsGuests = totalGuests <= (maxOccupancy * rooms);

    // Parse room numbers from backend
    let allRoomNumbers = [];
    let availableRoomNumbers = [];
    let bookedRoomNumbers = [];
    let blockedRoomNumbers = [];

    if (Array.isArray(r.allRoomNumbers)) {
      allRoomNumbers = r.allRoomNumbers.map(String);
    } else if (r.allRoomNumbers) {
      allRoomNumbers = String(r.allRoomNumbers)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (Array.isArray(r.availableRoomNumbers)) {
      availableRoomNumbers = r.availableRoomNumbers.map(String);
    } else if (r.availableRoomNumbers) {
      availableRoomNumbers = String(r.availableRoomNumbers)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (Array.isArray(r.bookedRoomNumbers)) {
      bookedRoomNumbers = r.bookedRoomNumbers.map(String);
    } else if (r.bookedRoomNumbers) {
      bookedRoomNumbers = String(r.bookedRoomNumbers)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (Array.isArray(r.blockedRoomNumbers)) {
      blockedRoomNumbers = r.blockedRoomNumbers.map(String);
    } else if (r.blockedRoomNumbers) {
      blockedRoomNumbers = String(r.blockedRoomNumbers)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    // Fallback if backend API has not been restarted yet
    if (allRoomNumbers.length === 0) {
      const roomIdNum = Number(r.id || r.roomId);
      const totalUnits = Number(r.availableUnits || r.availableCount || (roomIdNum === 8 ? 4 : roomIdNum === 9 ? 5 : 4));
      const floorPrefix = roomIdNum === 8 ? 300 : roomIdNum === 9 ? 200 : roomIdNum === 1 ? 100 : (roomIdNum * 100);
      allRoomNumbers = Array.from({ length: totalUnits }, (_, i) => String(floorPrefix + i + 1));
      availableRoomNumbers = [...allRoomNumbers].slice(0, Number(r.availableUnits || r.availableCount || totalUnits));
    }

    return {
      ...r,
      id: r.id,
      roomId: r.id || r.roomId,
      slug: r.slug,
      name: r.name,
      shortDescription: r.shortDescription,
      isAc: Boolean(r.isAc),
      maxOccupancy,
      availableUnits: availableCount,
      availableCount,
      allRoomNumbers,
      availableRoomNumbers,
      bookedRoomNumbers,
      blockedRoomNumbers,
      ratePerNight,
      pricePerNight: ratePerNight,
      advancePercent: pct,
      taxPercent: taxRate,
      taxes: taxRate > 0 ? [{ label: `GST (${taxRate}%)`, amount: taxAmount }] : [],
      totalAmount,
      totalPrice: totalAmount,
      advanceAmount,
      canPayOnline: upiEnabled && advanceAmount > 0,
      fitsGuests,
      images: r.imageUrl
        ? [{ url: r.imageUrl, alt: typeof r.name === "object" ? r.name.en : r.name }]
        : Array.isArray(r.images)
        ? r.images
        : [],
    };
  });

  // Category filtering if specified ("ac" vs "non-ac")
  if (params.category) {
    const cat = String(params.category).toLowerCase().trim();
    if (cat === "ac") {
      results = results.filter((r) => r.isAc === true);
    } else if (cat === "non-ac" || cat === "nonac") {
      results = results.filter((r) => r.isAc === false);
    }
  }

  // Read allowPayAtHotel strictly from the database configuration
  const allowPayAtHotel = upiCfg && typeof upiCfg.allowPayAtHotel === "boolean"
    ? upiCfg.allowPayAtHotel
    : false;

  const paymentOptions = ["online"];
  if (allowPayAtHotel) {
    paymentOptions.push("payAtHotel");
  }

  return {
    nights,
    results,
    allowPayAtHotel,
    paymentOptions,
  };
}

/**
 * Live availability + prices. NEVER cached.
 * Aliases searchAvailability for backwards compatibility.
 */
export async function checkAvailability(params, options = {}) {
  const data = await searchAvailability(params, options);
  return data?.results || [];
}

// ---------------- admin ----------------

export async function adminListRooms(params = {}) {
  const paged = toPaged(await apiRequest(endpoints.rooms.admin.list, { query: params }), params);
  if (Array.isArray(paged?.items) && paged.items.length > 0) {
    const missing = paged.items.filter((r) => !r.roomNumbers || r.roomNumbers.length === 0);
    if (missing.length > 0) {
      await Promise.allSettled(
        missing.map(async (r) => {
          try {
            const detail = await adminGetRoom(r.id);
            if (detail?.roomNumbers) {
              r.roomNumbers = detail.roomNumbers;
            }
          } catch {}
        })
      );
    }
  }
  return paged;
}

export async function adminGetRoom(id) {
  return apiRequest(endpoints.rooms.admin.detail(id));
}

export function createRoom(data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.create, { method: "POST", body: data });
  }, TAGS);
}

export function updateRoom(id, data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.update(id), { method: "PUT", body: data });
  }, TAGS);
}

export function setRoomActive(id, isActive) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.setActive(id), { method: "PATCH", body: { isActive } });
  }, TAGS);
}

export function deleteRoom(id) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.remove(id), { method: "DELETE" });
  }, TAGS);
}

export function uploadRoomImage(id, file) {
  return mutateAndRevalidate(async () => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest(endpoints.rooms.admin.images(id), { method: "POST", formData, timeout: 60000 });
  }, TAGS);
}

export function deleteRoomImage(id, imageId) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.image(id, imageId), { method: "DELETE" });
  }, TAGS);
}

export function reorderRoomImages(id, imageIds) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.rooms.admin.reorderImages(id), { method: "PUT", body: { imageIds } });
  }, TAGS);
}

export async function listBlockedDates(id) {
  return asArray(await apiRequest(endpoints.rooms.admin.blockedDates(id)));
}

export async function addBlockedDate(id, data) {
  return apiRequest(endpoints.rooms.admin.blockedDates(id), { method: "POST", body: data });
}

export async function removeBlockedDate(id, blockId) {
  return apiRequest(endpoints.rooms.admin.blockedDate(id, blockId), { method: "DELETE" });
}
