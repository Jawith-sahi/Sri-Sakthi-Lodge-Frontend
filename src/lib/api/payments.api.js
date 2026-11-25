import { apiRequest } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

// Payments are never cached and never trusted from the browser:
// the browser only forwards what Razorpay returned; the BACKEND verifies the signature.

/**
 * Asks the backend to create a Razorpay order for a booking.
 * @returns {{orderId:string, amount:number, currency:string, keyId?:string, bookingReference:string}}
 */
export async function createPaymentOrder({ bookingReference, token }, idempotencyKey) {
  return apiRequest(endpoints.payments.createOrder, {
    method: "POST",
    body: { bookingReference, token },
    auth: false,
    idempotencyKey,
  });
}

/**
 * Sends the identifiers returned by Razorpay Checkout to the backend for SERVER-SIDE signature verification.
 */
export async function verifyPayment(payload) {
  return apiRequest(endpoints.payments.verify, { method: "POST", body: payload, auth: false });
}

/** Re-checks status (e.g. after an interrupted payment or a page reload). */
export async function getPaymentStatus({ bookingReference, token }, { signal } = {}) {
  return apiRequest(endpoints.payments.status, { query: { bookingReference, token }, auth: false, signal });
}

// ---------------- UPI ----------------

/** Fetch active UPI configuration for public guest view */
export async function getPublicUpiConfig({ signal } = {}) {
  return apiRequest(endpoints.payments.upiConfig, { auth: false, signal });
}

/** Submit UTR transaction reference for UPI payment */
export async function submitUpiPayment({ bookingReference, utr, amount }) {
  return apiRequest(endpoints.payments.upiSubmit, {
    method: "POST",
    body: { bookingReference, utr, amount },
    auth: false,
  });
}

/** Admin: Get full UPI settings */
export async function adminGetUpiConfig() {
  return apiRequest(endpoints.payments.admin.upiConfig);
}

/** Admin: Update UPI settings */
export async function adminUpdateUpiConfig(payload) {
  return apiRequest(endpoints.payments.admin.upiConfig, {
    method: "PUT",
    body: payload,
  });
}

/** Admin: Verify or reject a guest's UPI payment */
export async function adminVerifyUpiPayment(bookingId, { paymentId, approved, notes }) {
  return apiRequest(endpoints.payments.admin.verifyUpi(bookingId), {
    method: "POST",
    body: { paymentId, approved, notes },
  });
}
