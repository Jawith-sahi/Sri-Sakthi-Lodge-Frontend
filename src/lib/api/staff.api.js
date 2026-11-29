import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// User / Staff management

export async function listStaff() {
  return toPaged(await apiRequest(endpoints.staff.list)).items;
}

export async function createStaff(data) {
  return apiRequest(endpoints.staff.create, { method: "POST", body: data });
}

export async function updateStaff(id, patch) {
  return apiRequest(endpoints.staff.update(id), { method: "PUT", body: patch });
}

export async function deleteStaff(id) {
  return apiRequest(endpoints.staff.delete(id), { method: "DELETE" });
}
