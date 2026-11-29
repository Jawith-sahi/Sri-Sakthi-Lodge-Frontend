import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Notice } from "@/components/ui/States";
import { getAddressLine, getDirectionsUrl, getLodgeEmail, getPublicPhones, getValidMapsUrl, getWhatsAppDisplay, getWhatsAppUrl, lodge } from "@/config/lodge";
import { loadContent } from "@/lib/content";

/** Address, phone numbers, WhatsApp, Email and map. Map embed only appears once a real embed URL is configured. */
export async function ContactInfo({ compact = false }) {
  const [t, content] = await Promise.all([
    getTranslations("contact"),
    loadContent(),
  ]);
  const phones = getPublicPhones(content);
  const whatsappUrl = getWhatsAppUrl(content, t("whatsappMessage"));
  const whatsappDisplay = getWhatsAppDisplay(content);
  const directionsUrl = getDirectionsUrl(content);
  const lodgeEmail = getLodgeEmail(content);
  const addressLine = getAddressLine(content);
  const mapsUrl = getValidMapsUrl(directionsUrl);
  const embed = lodge.mapsEmbedUrl && lodge.mapsEmbedUrl.startsWith("https://www.google.com/maps/embed") ? lodge.mapsEmbedUrl : null;

  return (
    <div className="space-y-6">
      <div className="flex gap-3">
        <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
        <div>
          <h3 className="font-serif text-lg font-bold text-primary-900">{t("addressTitle")}</h3>
          <address className="mt-1 not-italic text-ink">{addressLine}</address>
          {!compact ? <p className="mt-1 text-sm text-muted">{t("hoursNote", { time: lodge.checkIn.label })}</p> : null}
        </div>
      </div>

      <div className="flex gap-3">
        <Phone className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
        <div>
          <h3 className="font-serif text-lg font-bold text-primary-900">{t("phoneTitle")}</h3>
          {phones.length ? (
            <ul className="mt-1 space-y-1">
              {phones.map((p) => (
                <li key={p.digits}>
                  <a href={`tel:${p.tel}`} className="text-ink hover:text-primary hover:underline">
                    {p.name} · <span className="font-semibold">{p.display}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted">{t("noPhone")}</p>
          )}
        </div>
      </div>

      {whatsappUrl ? (
        <div className="flex gap-3">
          <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-lg font-bold text-primary-900">{t("whatsappTitle") || "WhatsApp"}</h3>
            <p className="mt-1">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-ink hover:text-primary hover:underline font-medium">
                +91 {whatsappDisplay || "94975 79047"}
              </a>
            </p>
          </div>
        </div>
      ) : null}

      {lodgeEmail ? (
        <div className="flex gap-3">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-lg font-bold text-primary-900">{t("emailTitle")}</h3>
            <p className="mt-1">
              <a href={`mailto:${lodgeEmail}`} className="text-ink hover:text-primary hover:underline font-medium">
                {lodgeEmail}
              </a>
            </p>
          </div>
        </div>
      ) : null}

      {/* Luxury Quick Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {phones.map((p) => (
          <a
            key={p.digits}
            href={`tel:${p.tel}`}
            className="group relative flex items-center justify-center gap-2.5 rounded-xl border border-[#C6A052]/40 bg-gradient-to-r from-[#102B50] via-[#163863] to-[#102B50] px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F3DE9E] shadow-[0_2px_10px_rgba(16,43,80,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A052] hover:shadow-[0_4px_16px_rgba(198,160,82,0.35)] active:translate-y-0 active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 text-[#E4C987] shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            <span className="truncate">{t("callPerson", { name: p.name })}</span>
          </a>
        ))}

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-center gap-2.5 rounded-xl border border-emerald-500/50 bg-gradient-to-r from-[#063022] via-[#09412f] to-[#063022] px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-200 shadow-[0_2px_10px_rgba(6,48,34,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:text-white hover:shadow-[0_4px_16px_rgba(52,211,153,0.35)] active:translate-y-0 active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            <span className="truncate">{t("whatsappUs")}</span>
          </a>
        ) : null}

        {lodgeEmail ? (
          <a
            href={`mailto:${lodgeEmail}`}
            className="group relative flex items-center justify-center gap-2.5 rounded-xl border border-[#C6A052]/40 bg-gradient-to-r from-[#102B50] via-[#163863] to-[#102B50] px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F3DE9E] shadow-[0_2px_10px_rgba(16,43,80,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A052] hover:text-white hover:shadow-[0_4px_16px_rgba(198,160,82,0.35)] active:translate-y-0 active:scale-[0.98]"
          >
            <Mail className="h-4 w-4 text-[#E4C987] shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            <span className="truncate">{t("emailUs")}</span>
          </a>
        ) : null}

        {directionsUrl ? (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] px-4 py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-[#102B50] shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(198,160,82,0.55)] active:translate-y-0 active:scale-[0.98] sm:col-span-2"
          >
            <MapPin className="h-4 w-4 text-[#102B50] shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            <span className="truncate">{t("directions")}</span>
          </a>
        ) : null}
      </div>

      {embed ? (
        <div className="space-y-2">
          <div className="aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-2xl border border-[#C6A052]/30 shadow-md">
            <iframe
              src={embed}
              title={lodge.name}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
          {directionsUrl ? (
            <div className="flex justify-end">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D32] hover:text-primary-900 transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C6A052]" />
                Navigate to exact location in Google Maps
              </a>
            </div>
          ) : null}
        </div>
      ) : (
        <Notice tone="info">{t("mapPending")}</Notice>
      )}
    </div>
  );
}
