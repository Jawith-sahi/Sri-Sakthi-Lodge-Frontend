import { useLocale, useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import { Stars } from "@/components/reviews/Stars";
import { formatDate } from "@/lib/utils/format";

/** Approved guest review with luxury styling and gold accents. */
export function ReviewCard({ review }) {
  const t = useTranslations("reviews");
  const locale = useLocale();
  return (
    <figure className="relative flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:border-accent-300/60 hover:shadow-[0_20px_40px_rgba(16,43,80,0.08)]">
      <Quote className="absolute right-5 top-5 h-8 w-8 text-accent-500/15" aria-hidden="true" />
      <div className="mb-4">
        <Stars rating={review.rating} label={t("stars", { count: Number(review.rating) || 0 })} />
      </div>
      <blockquote className="flex-1 whitespace-pre-line text-sm text-ink/90 font-light leading-relaxed">
        &ldquo;{review.text || review.reviewText}&rdquo;
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-line/60 pt-4 text-sm">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-900 text-xs font-bold text-accent-300">
          {(review.name || "G")[0].toUpperCase()}
        </div>
        <div>
          <span className="block font-semibold text-primary-950">{review.name}</span>
          {review.bookingReference ? (
            <span className="block text-[11px] font-mono text-emerald-700 font-medium">
              Verified Stay · {review.bookingReference}
            </span>
          ) : null}
          {review.createdAt ? (
            <span className="block text-xs text-muted">
              {formatDate(review.createdAt, locale, { month: "short", year: "numeric" })}
            </span>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
