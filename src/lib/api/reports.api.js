import { apiRequest } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// Reports are computed by the backend. Dates are yyyy-MM-dd in IST (Asia/Kolkata).

export async function getDashboardSummary() {
  return apiRequest(endpoints.reports.dashboard);
}

export async function getDailyReport({ from, to }) {
  return apiRequest(endpoints.reports.daily, { query: { from, to } });
}

export async function getMonthlyReport({ from, to }) {
  return apiRequest(endpoints.reports.monthly, { query: { from, to } });
}

export async function getOccupancyReport({ from, to }) {
  return apiRequest(endpoints.reports.occupancy, { query: { from, to } });
}

export async function getEnquiryReport({ from, to }) {
  return apiRequest(endpoints.reports.enquiries, { query: { from, to } });
}

/**
 * Server-generated export (CSV or XLSX). The file is streamed by the backend.
 * @param {{type?:"bookings"|"daily"|"monthly"|"occupancy"|"enquiries", from?:string, to?:string, status?:string, paymentStatus?:string, search?:string, format?:"csv"|"xlsx"}} params
 * @returns {Promise<{blob:Blob, filename:string|null}>}
 */
export async function exportReport({ type = "bookings", from, to, status, paymentStatus, search, format = "csv" } = {}) {
  return apiRequest(endpoints.reports.export, {
    query: { type, from, to, status, paymentStatus, search, format },
    responseType: "blob",
    timeout: 120000,
  });
}
