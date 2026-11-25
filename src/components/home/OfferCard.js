import { useLocale, useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/Button";
import { BookNowButton } from "@/components/ui/LuxuryButtons";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatDate } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

export function OfferCard({ offer }) {
  const t = useTranslations("offers");
  const locale = useLocale();
  const title = pick(offer.title, locale);
  const description = pick(offer.description, locale);
  const terms = pick(offer.terms, locale);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-accent-300/50 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-500 hover:shadow-[0_20px_40px_rgba(16,43,80,0.12)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-primary-950">
        <SmartImage
          src={offer.imageUrl || "/placeholders/offer.svg"}
          alt=""
          fill
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        {offer.endDate ? (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center rounded-full bg-primary-950/85 px-3 py-1 text-xs font-semibold text-accent-300 backdrop-blur-md border border-accent-300/30">
              {t("validUntil", { date: formatDate(offer.endDate, locale) })}
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-xl font-bold text-primary-950 transition-colors group-hover:text-primary-700">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted/90 font-light leading-relaxed">{description}</p> : null}
        {terms ? (
          <details className="mt-3 text-xs text-muted">
            <summary className="cursor-pointer font-medium text-accent-700 hover:underline">{t("terms")}</summary>
            <p className="mt-2 whitespace-pre-line rounded-lg bg-surface p-2.5 leading-relaxed">{terms}</p>
          </details>
        ) : null}
        <div className="mt-auto pt-5">
          <BookNowButton href={offer.ctaUrl && offer.ctaUrl.startsWith("/") ? offer.ctaUrl : "/booking"} fullWidth size="md">
            {t("bookNow")}
          </BookNowButton>
        </div>
      </div>
    </article>
  );
}
