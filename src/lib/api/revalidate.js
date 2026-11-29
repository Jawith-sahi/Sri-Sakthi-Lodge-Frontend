import { REVALIDATE_ROUTE } from "@/lib/api/endpoints";

// Cache tags used for PUBLIC data. Admin saves call revalidatePublic([...]) so changes show up
// on the website straight away, without a developer or a redeploy.
export const CACHE_TAGS = {
  rooms: "rooms",
  offers: "offers",
  gallery: "gallery",
  attractions: "attractions",
  reviews: "reviews",
  content: "content",
};

export const PUBLIC_REVALIDATE_SECONDS = 15;

/** Browser-side helper. Failure never blocks the admin's save (cache simply expires on its own). */
export async function revalidatePublic(tags) {
  if (typeof window === "undefined") return;
  try {
    const token = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("sri_sakthi_token") : null;
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    await fetch(REVALIDATE_ROUTE, {
      method: "POST",
      headers,
      body: JSON.stringify({ tags }),
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    /* ignore - revalidation is best-effort */
  }
}

export const isMock = false;
