// Central, validated access to environment variables.
// NOTE: NEXT_PUBLIC_* values are inlined at build time, so each one must be referenced literally.

const isProduction = process.env.NODE_ENV === "production";

export const env = {
  isProduction,
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5005").replace(/\/+$/, ""),
  useMock: false,
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
  imageHosts: (process.env.NEXT_PUBLIC_IMAGE_HOSTS || "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean),
};

/** True when real data can be requested from the backend API. */
export const isApiConfigured = Boolean(env.apiBaseUrl);
