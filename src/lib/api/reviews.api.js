import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { asArray, mutateAndRevalidate, publicGet } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";

const TAGS = [CACHE_TAGS.reviews];

/** Approved reviews only. Returns [] when there are none (the section is then hidden). */
export async function getApprovedReviews() {
  const items = asArray(await publicGet(endpoints.reviews.list, CACHE_TAGS.reviews));
  return items
    .filter((r) => !r.status || r.status === "approved")
    .map((r) => ({ ...r, text: r.text || r.reviewText || "" }));
}

/** Visitor-submitted review. It is saved as "pending" and only appears after an admin approves it. */
export async function submitReview(data) {
  const payload = {
    name: data.name,
    rating: Number(data.rating),
    bookingReference: data.bookingReference || null,
    reviewText: data.reviewText || data.text || "",
    text: data.text || data.reviewText || "",
  };
  return apiRequest(endpoints.reviews.submit, { method: "POST", body: payload, auth: false });
}

export async function adminListReviews(params = {}) {
  const res = await apiRequest(endpoints.reviews.admin.list, { query: params });
  const paged = toPaged(res, params);
  paged.items = (paged.items || []).map((r) => ({ ...r, text: r.text || r.reviewText || "" }));
  return paged;
}

/** @param {"approved"|"rejected"|"hidden"|"pending"} status */
export function adminModerateReview(id, status) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.reviews.admin.moderate(id), { method: "PATCH", body: { status } });
  }, TAGS);
}
