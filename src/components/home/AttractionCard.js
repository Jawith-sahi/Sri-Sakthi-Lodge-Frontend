import { useLocale, useTranslations } from "next-intl";
import { MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SmartImage } from "@/components/ui/SmartImage";
import { getValidMapsUrl } from "@/config/lodge";
import { pick } from "@/lib/utils/localize";

export function AttractionCard({ attraction }) {
  const t = useTranslations("attractions");
  const locale = useLocale();
  const name = pick(attraction.name, locale);
  const description = pick(attraction.description, locale);
  const category = attraction.category && t.has(`categories.${attraction.category}`) ? t(`categories.${attraction.category}`) : null;
  const mapsUrl = getValidMapsUrl(attraction.mapsUrl);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-400/60 hover:shadow-[0_20px_40px_rgba(16,43,80,0.1)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-primary-950">
        <SmartImage
          src={attraction.imageUrl || "/placeholders/attraction.svg"}
          fallbackSrc="/placeholders/attraction.svg"
          alt=""
          fill
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 45vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {category ? (
          <div className="absolute left-2 top-2 sm:left-3.5 sm:top-3.5">
            <span className="inline-flex items-center rounded-full bg-primary-950/80 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-accent-300 backdrop-blur-md border border-accent-300/25">
              {category}
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5 md:p-6">
        <h3 className="font-serif text-sm sm:text-lg md:text-xl font-bold text-primary-950 leading-snug transition-colors group-hover:text-primary-700">
          <Link href={`/attractions/${attraction.slug}`} className="after:absolute after:inset-0 relative line-clamp-2 hover:text-accent-600 transition-colors">
            {name}
          </Link>
        </h3>
        {description ? <p className="mt-1 sm:mt-2 line-clamp-2 sm:line-clamp-3 text-xs sm:text-sm text-muted/90 font-light leading-snug sm:leading-relaxed">{description}</p> : null}
        {mapsUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-auto inline-flex items-center gap-1 sm:gap-1.5 pt-2.5 sm:pt-4 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-accent-700 hover:text-accent-600 transition-colors"
          >
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" /> {t("viewOnMap")}
          </a>
        ) : null}
      </div>
    </article>
  );
}
