import { useLocale, useTranslations } from "next-intl";
import { Users, Sparkles, ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { BookNowButton } from "@/components/ui/LuxuryButtons";
import { SmartImage } from "@/components/ui/SmartImage";
import { AmenityList } from "@/components/rooms/AmenityList";
import { formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

/** Public price rule: show a price only when the API supplied a real positive number. */
export function getDisplayPrice(room, locale) {
  const n = Number(room?.startingPrice);
  return Number.isFinite(n) && n > 0 ? formatINR(n, locale) : null;
}

export function RoomCard({ room, priority = false }) {
  const tc = useTranslations("common");
  const locale = useLocale();

  const name = pick(room.name, locale);
  const description = pick(room.shortDescription, locale);
  const price = getDisplayPrice(room, locale);
  const cover = room.images?.[0];
  const coverUrl = cover?.url || "/placeholders/room.svg";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl sm:rounded-[var(--radius-card)] border border-line/80 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-accent-400/50 hover:shadow-[0_20px_40px_rgba(7,26,59,0.12)]">
      {/* Visual Image container with subtle Ken-Burns hover zoom */}
      <div className="relative aspect-[16/11] overflow-hidden bg-primary-950">
        <SmartImage
          src={coverUrl}
          fallbackSrc="/placeholders/room.svg"
          alt={pick(cover?.alt, locale) || name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 45vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        {/* Subtle dark gradient overlay at bottom of image */}
        <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-gradient-to-t from-black/60 to-transparent" />

        {/* AC / Non-AC Pill */}
        <div className="absolute left-2 top-2 sm:left-3.5 sm:top-3.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-primary-950/80 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-accent-200 backdrop-blur-md shadow-sm">
            {room.isAc ? "A/C Room" : "Non A/C"}
          </span>
        </div>

        {/* Special Offer Pill (Top Right) */}
        {room.offer ? (
          <div className="absolute right-2 top-2 sm:right-3.5 sm:top-3.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold shadow-md border border-amber-300/40">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              {room.offer.discountPercent > 0
                ? `${room.offer.discountPercent}% OFF`
                : (pick(room.offer.title, locale) || "Special Offer")}
            </span>
          </div>
        ) : null}

        {/* Floating Price Pill (Bottom Right) */}
        {price ? (
          <div className="absolute right-2 bottom-2 sm:right-3.5 sm:bottom-3.5">
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/95 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-bold text-primary-950 backdrop-blur-md shadow-md border border-accent-300/40">
              <span className="text-[9px] sm:text-[10px] uppercase font-medium text-muted">{tc("from")}</span>
              {room.offer && (room.offer.offerPrice || room.offer.discountPercent > 0) ? (
                <>
                  <span className="text-[10px] sm:text-[11px] line-through text-muted/70">{price}</span>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                    {formatINR(
                      room.offer.offerPrice ||
                        Math.round(Number(room.startingPrice) * (1 - room.offer.discountPercent / 100)),
                      locale
                    )}
                  </span>
                </>
              ) : (
                <span className="text-xs sm:text-sm font-extrabold text-primary-900">{price}</span>
              )}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-6">
        <div className="flex items-start justify-between gap-1 sm:gap-2">
          <h3 className="text-sm sm:text-xl font-serif font-bold text-primary-950 transition-colors group-hover:text-primary-700 leading-tight sm:leading-snug line-clamp-1 sm:line-clamp-none">
            {name}
          </h3>
        </div>

        {description ? (
          <p className="mt-1 sm:mt-2 line-clamp-2 text-xs sm:text-sm text-muted/90 font-light leading-snug sm:leading-relaxed">
            {description}
          </p>
        ) : null}

        <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-1 sm:gap-x-4 sm:gap-y-2 text-[10px] sm:text-xs font-medium text-ink">
          {room.maxOccupancy ? (
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-md bg-surface px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-muted">
              <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-accent-600" aria-hidden="true" />
              {tc("upTo", { count: Number(room.maxOccupancy) })}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-md bg-surface px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-muted">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-accent-600" aria-hidden="true" />
            <span className="hidden sm:inline">Spotless & Sanitized</span>
            <span className="sm:hidden">Sanitized</span>
          </span>
        </div>

        <AmenityList amenities={room.amenities} limit={3} inline className="mt-2 sm:mt-4 text-[10px] sm:text-xs hidden sm:flex" />

        <div className="mt-auto pt-2.5 sm:pt-6 border-t border-line/60">
          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-1.5 sm:gap-2.5">
            <LinkButton
              href={`/rooms/${room.slug}`}
              variant="outline"
              size="sm"
              fullWidth
              className="text-[11px] sm:text-xs py-1 sm:py-2 font-semibold hover:border-primary-700 text-center"
            >
              {tc("viewDetails")}
            </LinkButton>
            <BookNowButton
              href={`/booking?room=${encodeURIComponent(room.slug)}`}
              size="sm"
              fullWidth
              className="text-[11px] sm:text-xs py-1 sm:py-2 text-center"
            >
              Book Now
            </BookNowButton>
          </div>
        </div>
      </div>
    </article>
  );
}
