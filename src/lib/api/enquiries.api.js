import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

/** Public contact form. `website` is the honeypot field (must stay empty); `captchaToken` is optional. */
export async function submitEnquiry(data) {
  return apiRequest(endpoints.enquiries.submit, { method: "POST", body: data, auth: false });
}

export async function adminListEnquiries(params = {}) {
  return toPaged(await apiRequest(endpoints.enquiries.admin.list, { query: params }), params);
}

export async function adminGetEnquiry(id) {
  return apiRequest(endpoints.enquiries.admin.detail(id));
}

/** @param {{status?: "new"|"read"|"resolved", notes?: string}} patch */
export async function adminUpdateEnquiry(id, patch) {
  return apiRequest(endpoints.enquiries.admin.update(id), { method: "PATCH", body: patch });
}
