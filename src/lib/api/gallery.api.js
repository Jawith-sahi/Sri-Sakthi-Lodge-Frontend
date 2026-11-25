import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { asArray, mutateAndRevalidate, publicGet } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";

const TAGS = [CACHE_TAGS.gallery];

export async function getGallery() {
  const items = asArray(await publicGet(endpoints.gallery.list, CACHE_TAGS.gallery));
  return items.filter((g) => g.isPublished !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function adminListGallery(params = {}) {
  const paged = toPaged(await apiRequest(endpoints.gallery.admin.list, { query: params }), params);
  if (params.status && Array.isArray(paged?.items)) {
    const s = String(params.status).toLowerCase().trim();
    if (s === "published") {
      paged.items = paged.items.filter((item) => item.isPublished === true || item.IsPublished === true);
    } else if (s === "draft" || s === "archived") {
      paged.items = paged.items.filter((item) => item.isPublished === false || item.IsPublished === false || !item.isPublished);
    }
    paged.totalCount = paged.items.length;
    paged.totalPages = Math.max(1, Math.ceil(paged.totalCount / (paged.pageSize || 10)));
  }
  return paged;
}

export function adminCreateGalleryItem(data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.gallery.admin.create, { method: "POST", body: data });
  }, TAGS);
}

export function adminUpdateGalleryItem(id, data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.gallery.admin.update(id), { method: "PUT", body: data });
  }, TAGS);
}

export function adminDeleteGalleryItem(id) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.gallery.admin.remove(id), { method: "DELETE" });
  }, TAGS);
}

/**
 * Generic image upload used by offers / gallery / attractions / content forms.
 * @returns {Promise<{url:string}>} the stored image URL to save on the record.
 */
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest(endpoints.gallery.admin.upload, { method: "POST", formData, timeout: 60000 });
}
