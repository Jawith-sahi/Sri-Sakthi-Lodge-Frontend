import { getTranslations, getLocale } from "next-intl/server";
import { Lock, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "@/components/layout/BrandMark";
import { POLICY_LINKS, PUBLIC_NAV } from "@/constants/nav";
import { getAddressLine, getDirectionsUrl, getPublicPhones, getValidMapsUrl, getWhatsAppDisplay, getWhatsAppUrl, lodge } from "@/config/lodge";
import { settle } from "@/lib/api/client";
import { getRooms } from "@/lib/api/rooms.api";
import { getAttractions } from "@/lib/api/attractions.api";
import { pick } from "@/lib/utils/localize";

const FALLBACK_ROOMS = [
  { slug: "single-bed", name: { en: "Single Bed", ta: "ஒற்றை படுக்கை" } },
  { slug: "double-bed", name: { en: "Double Bed", ta: "இரட்டை படுக்கை" } },
  { slug: "standard-ac", name: { en: "Standard A/C", ta: "ஸ்டாண்டர்டு ஏசி" } },
  { slug: "three-bed-room", name: { en: "Three Bed Room", ta: "மூன்று படுக்கை அறை" } },
  { slug: "five-bed-room", name: { en: "Five Bed Room", ta: "ஐந்து படுக்கை அறை" } },
  { slug: "ac-suite-room", name: { en: "A/C Suite Room", ta: "ஏசி சூட் அறை" } },
];

export async function Footer() {
  const locale = await getLocale();
  const [t, tNav, { data: liveRooms }, { data: liveAttractions }] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    settle(getRooms()),
    settle(getAttractions()),
  ]);
  const phones = getPublicPhones();
  const whatsappUrl = getWhatsAppUrl();
  const whatsappDisplay = getWhatsAppDisplay();
  const directionsUrl = getDirectionsUrl();

  const validLiveRooms = (liveRooms || []).filter((r) => r.isActive !== false && !r.isDeleted);
  const roomsList = validLiveRooms.length > 0 ? validLiveRooms.slice(0, 10) : FALLBACK_ROOMS;
  const attractionsList = (liveAttractions || []).filter((a) => a.isPublished !== false).slice(0, 4);

  const linkClass = "text-primary-200/80 hover:text-accent-300 transition-colors font-light text-sm";

  return (
    <footer className="mt-20 border-t border-accent-400/25 bg-[#050b1a] text-primary-100 print:hidden relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-accent-500/10 blur-3xl pointer-events-none" />

      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-5 relative z-10">
        <div className="lg:col-span-2">
          <BrandMark light />
          <p className="mt-5 max-w-sm text-sm font-light leading-relaxed text-primary-200/90">{t("tagline")}</p>
          <p className="mt-5 flex items-start gap-2.5 text-sm font-light text-primary-200/80">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
            <span>{getAddressLine()}</span>
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent-400/30 bg-primary-900/40 px-3.5 py-1 text-xs text-accent-300 shadow-xs">
            <Sparkles className="h-3 w-3 text-accent-400 shrink-0" />
            <span>{t("hospitalityBadge")}</span>
          </div>
        </div>

        <nav aria-label={t("quickLinks")}>
          <h2 className="font-serif text-sm font-bold uppercase tracking-widest text-accent-400">{t("quickLinks")}</h2>
          <ul className="mt-5 space-y-2.5">
            {PUBLIC_NAV.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className={linkClass}>
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/booking/lookup" className={linkClass}>
                {tNav("findBooking")}
              </Link>
            </li>
            <li className="pt-1.5">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A052]/45 bg-[#102B50]/90 px-2.5 py-1 text-xs font-semibold text-[#F3DE9E] shadow-xs transition-all duration-200 hover:border-[#C6A052] hover:bg-[#163863] hover:text-white hover:shadow-[0_2px_10px_rgba(198,160,82,0.35)]"
              >
                <Lock className="h-3 w-3 text-[#E4C987] shrink-0" aria-hidden="true" />
                <span>{tNav("staffPortal")}</span>
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          {roomsList.length > 0 ? (
            <>
              <h2 className="font-serif text-sm font-bold uppercase tracking-widest text-accent-400">{t("roomsTitle")}</h2>
              <ul className="mt-5 space-y-2.5">
                {roomsList.map((r) => (
                  <li key={r.slug || r.id}>
                    <Link href={`/rooms/${r.slug}`} className={linkClass}>
                      {pick(r.name, locale)}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {attractionsList.length > 0 ? (
            <>
              <h2 className="mt-8 font-serif text-sm font-bold uppercase tracking-widest text-accent-400">{t("attractionsTitle")}</h2>
              <ul className="mt-4 space-y-2">
                {attractionsList.map((a) => (
                  <li key={a.slug || a.id}>
                    <Link href="/attractions" className={linkClass}>
                      {pick(a.name, locale)}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <div>
          <h2 className="font-serif text-sm font-bold uppercase tracking-widest text-accent-400">{t("contactTitle")}</h2>
          <ul className="mt-5 space-y-3.5 text-sm">
            {phones.map((p) => (
              <li key={p.digits}>
                <a href={`tel:${p.tel}`} className={`${linkClass} inline-flex items-center gap-2`}>
                  <Phone className="h-4 w-4 text-accent-400 shrink-0" aria-hidden="true" />
                  <span>
                    {p.name} · {p.display}
                  </span>
                </a>
              </li>
            ))}
            {lodge.email ? (
              <li>
                <a href={`mailto:${lodge.email}`} className={`${linkClass} inline-flex items-center gap-2`}>
                  <Mail className="h-4 w-4 text-accent-400 shrink-0" aria-hidden="true" />
                  <span>{lodge.email}</span>
                </a>
              </li>
            ) : null}
            {whatsappUrl ? (
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-2`}>
                  <MessageCircle className="h-4 w-4 text-accent-400 shrink-0" aria-hidden="true" />
                  <span>WhatsApp · {whatsappDisplay || "94975 79047"}</span>
                </a>
              </li>
            ) : null}
            {directionsUrl ? (
              <li>
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-2`}>
                  <MapPin className="h-4 w-4 text-accent-400 shrink-0" aria-hidden="true" />
                  <span>Google Maps Directions</span>
                </a>
              </li>
            ) : null}
          </ul>
          <h2 className="mt-8 font-serif text-sm font-bold uppercase tracking-widest text-accent-400">{t("policiesTitle")}</h2>
          <ul className="mt-4 space-y-2">
            {POLICY_LINKS.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className={linkClass}>
                  {t(`policyLinks.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-accent-400/15 bg-black/40 pb-24 md:pb-0">
        <div className="container-page py-6 text-center text-xs text-primary-300/70 font-light">
          {t("copyright", { year: new Date().getFullYear() })} · Designed with coastal elegance.
        </div>
      </div>
    </footer>
  );
}
