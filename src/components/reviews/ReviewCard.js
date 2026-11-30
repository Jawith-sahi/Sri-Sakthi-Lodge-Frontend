import { useLocale, useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import { Stars } from "@/components/reviews/Stars";
import { formatDate } from "@/lib/utils/format";

/** Approved guest review with luxury styling and gold accents. */
export function ReviewCard({ review }) {
  const t = useTranslations("reviews");
  const locale = useLocale();
  return (
    <figure className="relative flex h-full flex-col rounded-xl sm:rounded-2xl border border-line bg-white p-3.5 sm:p-5 md:p-6 shadow-card transition-all duration-300 hover:border-accent-300/60 hover:shadow-[0_20px_40px_rgba(16,43,80,0.08)]">
      <Quote className="absolute right-2.5 top-2.5 h-4 w-4 text-accent-500/15 sm:right-4 sm:top-4 sm:h-6 sm:w-6 md:right-5 md:top-5 md:h-8 md:w-8" aria-hidden="true" />
      <div className="mb-2 sm:mb-4 pr-5 sm:pr-8">
        <Stars rating={review.rating} label={t("stars", { count: Number(review.rating) || 0 })} />
      </div>
      <blockquote className="flex-1 whitespace-pre-line text-xs sm:text-sm text-ink/90 font-light leading-snug sm:leading-relaxed break-words [overflow-wrap:anywhere] line-clamp-4">
        &ldquo;{review.text || review.reviewText}&rdquo;
      </blockquote>
      <figcaption className="mt-3 sm:mt-5 flex items-center gap-2 sm:gap-3 border-t border-line/60 pt-2.5 sm:pt-4 text-xs sm:text-sm">
        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-primary-900 text-[11px] sm:text-xs font-bold text-accent-300">
          {(review.name || "G")[0].toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-primary-950 text-xs sm:text-sm">{review.name}</span>
          {review.bookingReference ? (
            <span className="block truncate text-[10px] sm:text-[11px] font-mono text-emerald-700 font-medium">
              Verified Stay · {review.bookingReference}
            </span>
          ) : null}
          {review.createdAt ? (
            <span className="block truncate text-[10px] sm:text-xs text-muted">
              {formatDate(review.createdAt, locale, { month: "short", year: "numeric" })}
            </span>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
