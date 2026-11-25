import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// Guest data is private: never cached, never exposed on public pages.

export async function adminListGuests(params = {}) {
  return toPaged(await apiRequest(endpoints.guests.list, { query: params }), params);
}

export async function adminGetGuest(id) {
  return apiRequest(endpoints.guests.detail(id));
}
