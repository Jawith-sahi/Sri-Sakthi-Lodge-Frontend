import { apiRequest, toPaged } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// All booking calls are uncached (`cache: "no-store"` is the client default for non-public requests).

/**
 * Creates a booking on the backend. The backend recalculates price/availability and answers with the
 * authoritative amounts. `idempotencyKey` makes accidental double submits safe.
 */
export async function createBooking(payload, idempotencyKey) {
  return apiRequest(endpoints.bookings.create, {
    method: "POST",
    body: payload,
    auth: false,
    idempotencyKey,
  });
}

/** Read a booking with the reference and optional access token returned by createBooking / lookup. */
export async function getPublicBooking(reference, token, { signal } = {}) {
  const query = token ? { token } : {};
  return apiRequest(endpoints.bookings.publicGet(reference), { query, auth: false, signal });
}

/** Lookup = booking reference + phone number used when booking. */
export async function lookupBooking({ reference, phone }) {
  return apiRequest(endpoints.bookings.lookup, { method: "POST", body: { reference, phone }, auth: false });
}

/** Guest-initiated cancellation. Refund bank details (if any) go straight to the backend - never stored in the browser. */
export async function cancelBooking(reference, payload) {
  return apiRequest(endpoints.bookings.cancel(reference), { method: "POST", body: payload, auth: false });
}

// ---------------- admin ----------------

export async function adminListBookings(params = {}) {
  const paged = toPaged(await apiRequest(endpoints.bookings.admin.list, { query: params }), params);
  if (Array.isArray(paged?.items) && paged.items.length > 0) {
    const missing = paged.items.filter((b) => !b.roomNumber);
    if (missing.length > 0) {
      await Promise.allSettled(
        missing.map(async (b) => {
          try {
            const detail = await adminGetBooking(b.id);
            if (detail?.roomNumber) {
              b.roomNumber = detail.roomNumber;
            }
          } catch {}
        })
      );
    }
  }
  return paged;
}

export async function adminGetBooking(id) {
  return apiRequest(endpoints.bookings.admin.detail(id));
}

/** Manual / walk-in booking created by staff. */
export async function adminCreateBooking(payload) {
  return apiRequest(endpoints.bookings.admin.create, { method: "POST", body: payload });
}

/** The backend validates the transition and returns an error we show as-is. */
export async function adminUpdateBookingStatus(id, status) {
  return apiRequest(endpoints.bookings.admin.updateStatus(id), { method: "PATCH", body: { status } });
}

export async function adminUpdateBookingPaymentStatus(id, payload) {
  return apiRequest(endpoints.bookings.admin.updatePaymentStatus(id), { method: "PATCH", body: payload });
}

export async function adminCancelBooking(id, payload = {}) {
  return apiRequest(endpoints.bookings.admin.cancel(id), { method: "POST", body: payload });
}

export async function adminDeleteBooking(id) {
  return apiRequest(endpoints.bookings.admin.delete(id), { method: "DELETE" });
}
