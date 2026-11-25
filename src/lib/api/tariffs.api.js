import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { mutateAndRevalidate } from "@/lib/api/helpers";
import { CACHE_TAGS } from "@/lib/api/revalidate";

const TAGS = [CACHE_TAGS.rooms]; // starting prices on public room cards

export async function adminListTariffs(params = {}) {
  return toPaged(await apiRequest(endpoints.tariffs.list, { query: params }), params);
}

export function adminCreateTariff(data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.tariffs.create, { method: "POST", body: data });
  }, TAGS);
}

export function adminUpdateTariff(id, data) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.tariffs.update(id), { method: "PUT", body: data });
  }, TAGS);
}

export function adminDeleteTariff(id) {
  return mutateAndRevalidate(async () => {
    return apiRequest(endpoints.tariffs.remove(id), { method: "DELETE" });
  }, TAGS);
}
