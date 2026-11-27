import { BUSINESS_CONFIG } from "../config/business.config";

/**
 * Builds Schema.org/Review collection & AggregateRating.
 *
 * @param {Array<Object>} reviews
 * @returns {Object|null}
 */
export function buildReviewsSchema(reviews = []) {
  if (!Array.isArray(reviews) || reviews.length === 0) return null;

  const validReviews = reviews.filter((r) => r.rating && Number(r.rating) >= 1 && Number(r.rating) <= 5);
  if (validReviews.length === 0) return null;

  const sum = validReviews.reduce((acc, curr) => acc + Number(curr.rating), 0);
  const avg = Number((sum / validReviews.length).toFixed(1));

  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${BUSINESS_CONFIG.url}/#lodging`,
    name: BUSINESS_CONFIG.brandName,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: avg,
      reviewCount: validReviews.length,
      bestRating: 5,
      worstRating: 1,
    },
    review: validReviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: r.authorName || r.guestName || "Verified Guest",
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: Number(r.rating),
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: r.comment || r.body || "",
      datePublished: r.createdAt ? new Date(r.createdAt).toISOString().split("T")[0] : undefined,
    })),
  };
}
