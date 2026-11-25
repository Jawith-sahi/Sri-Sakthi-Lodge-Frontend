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
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line/80 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-accent-400/50 hover:shadow-[0_20px_40px_rgba(7,26,59,0.12)]">
      {/* Visual Image container with subtle Ken-Burns hover zoom */}
      <div className="relative aspect-[16/11] overflow-hidden bg-primary-950">
        <SmartImage
          src={coverUrl}
          alt={pick(cover?.alt, locale) || name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        {/* Subtle dark gradient overlay at bottom of image */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />

        {/* AC / Non-AC Pill */}
        <div className="absolute left-3.5 top-3.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-primary-950/80 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-accent-200 backdrop-blur-md shadow-sm">
            {room.isAc ? "A/C Room" : "Non A/C"}
          </span>
        </div>

        {/* Special Offer Pill (Top Right) */}
        {room.offer ? (
          <div className="absolute right-3.5 top-3.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2.5 py-1 text-xs font-bold shadow-md border border-amber-300/40">
              <Sparkles className="h-3 w-3" />
              {room.offer.discountPercent > 0
                ? `${room.offer.discountPercent}% OFF`
                : (pick(room.offer.title, locale) || "Special Offer")}
            </span>
          </div>
        ) : null}

        {/* Floating Price Pill (Bottom Right) */}
        {price ? (
          <div className="absolute right-3.5 bottom-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary-950 backdrop-blur-md shadow-md border border-accent-300/40">
              <span className="text-[10px] uppercase font-medium text-muted">{tc("from")}</span>
              {room.offer && (room.offer.offerPrice || room.offer.discountPercent > 0) ? (
                <>
                  <span className="text-[11px] line-through text-muted/70">{price}</span>
                  <span className="text-sm font-extrabold text-emerald-700">
                    {formatINR(
                      room.offer.offerPrice ||
                        Math.round(Number(room.startingPrice) * (1 - room.offer.discountPercent / 100)),
                      locale
                    )}
                  </span>
                </>
              ) : (
                <span className="text-sm font-extrabold text-primary-900">{price}</span>
              )}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl font-serif font-bold text-primary-950 transition-colors group-hover:text-primary-700 leading-snug">
            {name}
          </h3>
        </div>

        {description ? (
          <p className="mt-2 line-clamp-2 text-sm text-muted/90 font-light leading-relaxed">
            {description}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-ink">
          {room.maxOccupancy ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-muted">
              <Users className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              {tc("upTo", { count: Number(room.maxOccupancy) })}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
            Spotless & Sanitized
          </span>
        </div>

        <AmenityList amenities={room.amenities} limit={3} inline className="mt-4 text-xs" />

        <div className="mt-auto pt-6 border-t border-line/60">
          <div className="grid grid-cols-2 gap-2.5">
            <LinkButton
              href={`/rooms/${room.slug}`}
              variant="outline"
              size="md"
              className="text-xs font-semibold hover:border-primary-700"
            >
              {tc("viewDetails")}
            </LinkButton>
            <BookNowButton
              href={`/booking?room=${encodeURIComponent(room.slug)}`}
              size="sm"
            >
              Book Now
            </BookNowButton>
          </div>
        </div>
      </div>
    </article>
  );
}
