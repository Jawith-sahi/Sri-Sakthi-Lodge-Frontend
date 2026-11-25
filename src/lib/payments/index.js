import { razorpayAdapter } from "@/lib/payments/razorpayAdapter";

/** Real Razorpay everywhere. */
export function getPaymentAdapter() {
  return razorpayAdapter;
}
