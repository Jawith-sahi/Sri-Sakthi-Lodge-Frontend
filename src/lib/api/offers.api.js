import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { asArray, mutateAndRevalidate, publicGet } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";

const TAGS = [CACHE_TAGS.offers];

export function parseOfferMetadata(offer) {
  if (!offer) return offer;
  let meta = {};
  const rawDesc = typeof offer.description === "object" ? offer.description?.en : (offer.descEn || "");
  if (typeof rawDesc === "string" && rawDesc.trim().startsWith("{")) {
    try {
      meta = JSON.parse(rawDesc);
    } catch {}
  }
  const roomId = offer.roomId != null ? Number(offer.roomId) : (meta.roomId != null ? Number(meta.roomId) : null);
  const discountPercent = offer.discountPercent != null ? Number(offer.discountPercent) : (meta.discountPercent != null ? Number(meta.discountPercent) : 0);
  const offerPrice = offer.offerPrice != null ? Number(offer.offerPrice) : (meta.offerPrice != null ? Number(meta.offerPrice) : null);

  const descEn = meta.description !== undefined ? meta.description : (typeof offer.description === "object" ? (offer.description?.en || "") : (offer.descEn || ""));
  const descTa = typeof offer.description === "object" ? (offer.description?.ta || "") : (offer.descTa || "");

  return {
    ...offer,
    roomId,
    discountPercent,
    offerPrice,
    descEn,
    descTa,
    description: { en: descEn, ta: descTa },
  };
}

/** Published offers that are currently valid. */
export async function getOffers() {
  const items = asArray(await publicGet(endpoints.offers.list, CACHE_TAGS.offers));
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return items
    .map(parseOfferMetadata)
    .filter(
      (o) => o.isPublished !== false && (!o.startDate || o.startDate <= today) && (!o.endDate || o.endDate >= today)
    );
}

export async function adminListOffers(params = {}) {
  const raw = await apiRequest(endpoints.offers.admin.list, { query: params });
  const paged = toPaged(raw, params);
  paged.items = (paged.items || []).map(parseOfferMetadata);
  return paged;
}

export function adminCreateOffer(data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.offers.admin.create, { method: "POST", body: data });
  }, TAGS);
}

export function adminUpdateOffer(id, data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.offers.admin.update(id), { method: "PUT", body: data });
  }, TAGS);
}

export function adminDeleteOffer(id) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.offers.admin.remove(id), { method: "DELETE" });
  }, TAGS);
}
