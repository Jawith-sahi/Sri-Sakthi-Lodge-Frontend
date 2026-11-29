import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Phone, Sparkles, Tag, Users } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Section } from "@/components/common/Section";
import { AvailabilityForm } from "@/components/booking/AvailabilityForm";
import { RoomCard, getDisplayPrice } from "@/components/rooms/RoomCard";
import { RoomGallery } from "@/components/rooms/RoomGallery";
import { AmenityList } from "@/components/rooms/AmenityList";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getRoom, getRooms } from "@/lib/api/rooms.api";
import { settle } from "@/lib/api/client";
import { getPrimaryPhone } from "@/config/lodge";
import { breadcrumbJsonLd, hotelRoomJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate, formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

export async function generateStaticParams() {
  const { data } = await settle(getRooms());
  return (data || []).map((room) => ({ slug: room.slug }));
}

async function loadRoom(slug) {
  const { data, error } = await settle(getRoom(slug));
  if (data) return data;
  // Unknown room, or the backend is not connected: show the proper 404. Anything else is a real failure -> error page.
  if (!error || error.code === "not_found" || error.code === "not_configured") notFound();
  throw error;
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const { data: room } = await settle(getRoom(slug));
  if (!room) return buildMetadata({ locale, path: `/rooms/${slug}`, title: "Room", noindex: true });
  const t = await getTranslations({ locale, namespace: "meta.roomDetail" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const name = pick(room.name, locale);
  return buildMetadata({
    locale,
    path: `/rooms/${slug}`,
    title: `${name} – ${room.isAc ? tc("ac") : tc("nonAc")}`,
    description: pick(room.shortDescription, locale) || t("description", { name }),
    image: room.images?.[0]?.url,
  });
}

export default async function RoomDetailPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const room = await loadRoom(slug);
  const [t, tc, tNav] = await Promise.all([
    getTranslations("rooms"),
    getTranslations("common"),
    getTranslations("nav"),
  ]);
  const { data: allRooms } = await settle(getRooms());

  const name = pick(room.name, locale);
  const description = pick(room.description, locale) || pick(room.shortDescription, locale);
  const price = getDisplayPrice(room, locale);
  const phone = getPrimaryPhone();
  const related = (allRooms || [])
    .filter((r) => r.slug !== room.slug)
    .sort((a, b) => Number(b.isAc === room.isAc) - Number(a.isAc === room.isAc))
    .slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          hotelRoomJsonLd({ locale, room }),
          breadcrumbJsonLd(locale, [
            { name: tNav("home"), path: "/" },
            { name: tNav("rooms"), path: "/rooms" },
            { name, path: `/rooms/${room.slug}` },
          ]),
        ]}
      />
      <Breadcrumbs items={[{ name: tNav("home"), href: "/" }, { name: tNav("rooms"), href: "/rooms" }, { name }]} />

      <Section className="!pt-6">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <RoomGallery images={room.images} name={name} />

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-primary-900">{name}</h1>
                <StatusBadge tone={room.isAc ? "gold" : "gray"}>{room.isAc ? tc("ac") : tc("nonAc")}</StatusBadge>
              </div>
              {room.maxOccupancy ? (
                <p className="mt-3 inline-flex items-center gap-2 text-ink">
                  <Users className="h-5 w-5 text-[#C6A052]" aria-hidden="true" />
                  {t("occupancy", { count: Number(room.maxOccupancy) })}
                </p>
              ) : null}

              {description ? (
                <div className="mt-6">
                  <h2 className="mb-2 font-serif text-2xl font-bold text-primary-900">{t("about")}</h2>
                  <div className="space-y-3 leading-relaxed text-ink">
                    {description.split(/\n\s*\n/).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              ) : null}

              {room.amenities?.length ? (
                <div className="mt-6">
                  <h2 className="mb-3 font-serif text-2xl font-bold text-primary-900">{t("facilities")}</h2>
                  <AmenityList amenities={room.amenities} />
                </div>
              ) : null}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start" aria-label={t("rates")}>
            <div className="rounded-2xl border border-[#C6A052]/20 bg-white p-6 shadow-md sm:p-7">
              {room.offer ? (
                <div className="mb-4 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-amber-100/60 p-4 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                    <span className="font-bold text-amber-950 text-sm">
                      {pick(room.offer.title, locale)}
                    </span>
                    {room.offer.discountPercent > 0 ? (
                      <span className="rounded-full bg-amber-500 text-white text-[11px] font-black px-2 py-0.5 ml-auto">
                        {room.offer.discountPercent}% OFF
                      </span>
                    ) : null}
                  </div>
                  {pick(room.offer.description, locale) ? (
                    <p className="mt-1 text-xs text-amber-900 leading-relaxed font-light">
                      {pick(room.offer.description, locale)}
                    </p>
                  ) : null}
                  {room.offer.endDate ? (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-800">
                      Offer valid until {formatDate(room.offer.endDate, locale)}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <h2 className="font-serif text-xl font-bold text-primary-900">{t("rates")}</h2>
              <p className="mt-2">
                {price ? (
                  <>
                    <span className="text-sm font-medium text-muted">{tc("from")} </span>
                    {room.offer && (room.offer.offerPrice || room.offer.discountPercent > 0) ? (
                      <>
                        <span className="text-lg line-through text-muted/70 mr-2">{price}</span>
                        <span className="font-serif text-4xl font-bold text-emerald-700">
                          {formatINR(
                            room.offer.offerPrice ||
                              Math.round(Number(room.startingPrice) * (1 - room.offer.discountPercent / 100)),
                            locale
                          )}
                        </span>
                      </>
                    ) : (
                      <span className="font-serif text-4xl font-bold text-[#102B50]">{price}</span>
                    )}
                    <span className="text-sm font-medium text-muted"> / {tc("perNight")}</span>
                  </>
                ) : (
                  <span className="font-medium text-primary-700">{tc("contactForRates")}</span>
                )}
              </p>
              <p className="mt-1 text-xs text-muted">{t("ratesNote")}</p>
              <div className="mt-5 border-t border-[#C6A052]/15 pt-5">
                <AvailabilityForm roomSlug={room.slug} category={room.isAc ? "ac" : "non-ac"} compact />
              </div>
              {phone ? (
                <LinkButton external href={`tel:${phone.tel}`} variant="outline" fullWidth className="mt-3">
                  <Phone className="h-4 w-4" aria-hidden="true" /> {tNav("callNow")} · {phone.display}
                </LinkButton>
              ) : null}
            </div>
          </aside>
        </div>
      </Section>

      {related.length ? (
        <Section tone="muted">
          <h2 className="mb-8 font-serif text-3xl font-bold text-primary-900">{t("related")}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.id || r.slug}>
                <RoomCard room={r} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
