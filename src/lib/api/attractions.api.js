import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { asArray, mutateAndRevalidate, publicGet } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";

const TAGS = [CACHE_TAGS.attractions];

export async function getAttractions() {
  const items = asArray(await publicGet(endpoints.attractions.list, CACHE_TAGS.attractions));
  return items.filter((a) => a.isPublished !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Throws ApiError(code "not_found") when missing. */
export async function getAttraction(slug) {
  return publicGet(endpoints.attractions.detail(slug), CACHE_TAGS.attractions);
}

export async function adminListAttractions(params = {}) {
  return toPaged(await apiRequest(endpoints.attractions.admin.list, { query: params }), params);
}

export function adminCreateAttraction(data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.attractions.admin.create, { method: "POST", body: data });
  }, TAGS);
}

export function adminUpdateAttraction(id, data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.attractions.admin.update(id), { method: "PUT", body: data });
  }, TAGS);
}

export function adminDeleteAttraction(id) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.attractions.admin.remove(id), { method: "DELETE" });
  }, TAGS);
}
