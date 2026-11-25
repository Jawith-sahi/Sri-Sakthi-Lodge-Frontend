import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// Staff management (owner only). The BACKEND enforces the owner role.

export async function listStaff() {
  return toPaged(await apiRequest(endpoints.staff.list)).items;
}

export async function createStaff(data) {
  return apiRequest(endpoints.staff.create, { method: "POST", body: data });
}

export async function updateStaff(id, patch) {
  return apiRequest(endpoints.staff.update(id), { method: "PATCH", body: patch });
}
