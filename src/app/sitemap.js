import { routing } from "@/i18n/routing";
import { loadAttractions } from "@/lib/content";
import { getRooms } from "@/lib/api/rooms.api";
import { safely } from "@/lib/api/client";
import { buildAbsoluteUrl, buildLanguageAlternates } from "@/seo/metadata/canonical.builder";

export const revalidate = 3600; // 1 hour ISR revalidation

/**
 * Enterprise XML Sitemap Generator
 * Strictly serves 200-OK canonical routes on https://srisakthilodge.com
 * Includes lastModified, changeFrequency, priority, and hreflang language alternates.
 */
export default async function sitemap() {
  const entries = [];
  const now = new Date().toISOString();

  // Route registry with crawl priority and change frequency configuration
  const staticRoutes = [
    { path: "/", priority: 1.0, changeFrequency: "daily" },
    { path: "/rooms", priority: 0.9, changeFrequency: "daily" },
    { path: "/booking", priority: 0.85, changeFrequency: "weekly" },
    { path: "/attractions", priority: 0.8, changeFrequency: "weekly" },
    { path: "/gallery", priority: 0.75, changeFrequency: "weekly" },
    { path: "/reviews", priority: 0.75, changeFrequency: "daily" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
    { path: "/policies", priority: 0.5, changeFrequency: "monthly" },
    { path: "/cancellation-policy", priority: 0.5, changeFrequency: "monthly" },
    { path: "/terms-and-conditions", priority: 0.5, changeFrequency: "monthly" },
    { path: "/privacy-policy", priority: 0.5, changeFrequency: "monthly" },
  ];

  // Helper to add multilingual versions of a route
  const addLocalizedEntries = (routePath, priority, changeFrequency, lastModified = now) => {
    const alternates = {
      languages: buildLanguageAlternates(routePath),
    };

    routing.locales.forEach((locale) => {
      entries.push({
        url: buildAbsoluteUrl(locale, routePath),
        lastModified,
        changeFrequency,
        priority,
        alternates,
      });
    });
  };

  // 1. Static Public Pages
  staticRoutes.forEach(({ path, priority, changeFrequency }) => {
    addLocalizedEntries(path, priority, changeFrequency);
  });

  // 2. Dynamic Room Pages (Programmatic SEO)
  const rooms = await safely(getRooms(), []);
  const roomList = Array.isArray(rooms) ? rooms : rooms?.items || [];
  roomList.forEach((room) => {
    if (room?.slug && room.isActive !== false) {
      addLocalizedEntries(`/rooms/${room.slug}`, 0.9, "daily");
    }
  });

  // 3. Dynamic Attraction Pages (Local Travel Programmatic SEO)
  const attractionsData = await safely(loadAttractions("en"), { items: [] });
  const attractionList = Array.isArray(attractionsData) ? attractionsData : attractionsData?.items || [];
  attractionList.forEach((attraction) => {
    if (attraction?.slug) {
      addLocalizedEntries(`/attractions/${attraction.slug}`, 0.8, "weekly");
    }
  });

  return entries;
}
