import { buildLodgingBusinessSchema } from "@/seo/schemas/lodging.schema";
import { buildHotelRoomSchema } from "@/seo/schemas/room.schema";
import { buildBreadcrumbSchema } from "@/seo/schemas/breadcrumb.schema";
import { buildTouristAttractionSchema } from "@/seo/schemas/attraction.schema";
import { buildReviewsSchema } from "@/seo/schemas/review.schema";
import { buildImageGallerySchema } from "@/seo/schemas/gallery.schema";
import { buildWebSiteSchema, buildOrganizationSchema } from "@/seo/schemas/website.schema";

export function lodgingBusinessJsonLd({ locale, description, image, reviews = [], sameAs = [] }) {
  return buildLodgingBusinessSchema({ locale, description, image, reviews });
}

export function hotelRoomJsonLd({ locale, room }) {
  return buildHotelRoomSchema({ locale, room });
}

export function breadcrumbJsonLd(locale, items) {
  return buildBreadcrumbSchema(locale, items);
}

export function touristAttractionJsonLd({ locale, attraction }) {
  return buildTouristAttractionSchema({ locale, attraction });
}

export function reviewsJsonLd(reviews) {
  return buildReviewsSchema(reviews);
}

export function imageGalleryJsonLd(locale, items) {
  return buildImageGallerySchema(locale, items);
}

export function webSiteJsonLd(locale) {
  return buildWebSiteSchema(locale);
}

export function organizationJsonLd() {
  return buildOrganizationSchema();
}

/** Only call with REAL FAQ entries. Returns null when there are none. */
export function faqJsonLd(faqs) {
  const valid = (faqs || []).filter((f) => f.question && f.answer);
  if (!valid.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
