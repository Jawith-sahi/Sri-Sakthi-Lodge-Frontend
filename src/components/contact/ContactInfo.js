import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Notice } from "@/components/ui/States";
import { getAddressLine, getDirectionsUrl, getPublicPhones, getValidMapsUrl, getWhatsAppDisplay, getWhatsAppUrl, lodge } from "@/config/lodge";

/** Address, phone numbers, WhatsApp, Email and map. Map embed only appears once a real embed URL is configured. */
export async function ContactInfo({ compact = false }) {
  const t = await getTranslations("contact");
  const phones = getPublicPhones();
  const whatsappUrl = getWhatsAppUrl(t("whatsappMessage"));
  const whatsappDisplay = getWhatsAppDisplay();
  const directionsUrl = getDirectionsUrl();
  const mapsUrl = getValidMapsUrl();
  const embed = lodge.mapsEmbedUrl && lodge.mapsEmbedUrl.startsWith("https://www.google.com/maps/embed") ? lodge.mapsEmbedUrl : null;

  return (
    <div className="space-y-6">
      <div className="flex gap-3">
        <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
        <div>
          <h3 className="font-serif text-lg font-bold text-primary-900">{t("addressTitle")}</h3>
          <address className="mt-1 not-italic text-ink">{getAddressLine()}</address>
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

      {lodge.email ? (
        <div className="flex gap-3">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-[#C6A052]" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-lg font-bold text-primary-900">{t("emailTitle")}</h3>
            <p className="mt-1">
              <a href={`mailto:${lodge.email}`} className="text-ink hover:text-primary hover:underline font-medium">
                {lodge.email}
              </a>
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {phones.map((p) => (
          <LinkButton key={p.digits} external href={`tel:${p.tel}`} variant={p.primary ? "primary" : "outline"}>
            <Phone className="h-4 w-4" aria-hidden="true" /> {t("callPerson", { name: p.name })}
          </LinkButton>
        ))}
        {whatsappUrl ? (
          <LinkButton external href={whatsappUrl} variant="outline">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> {t("whatsappUs")}
          </LinkButton>
        ) : null}
        {lodge.email ? (
          <LinkButton external href={`mailto:${lodge.email}`} variant="outline">
            <Mail className="h-4 w-4" aria-hidden="true" /> {t("emailUs")}
          </LinkButton>
        ) : null}
        {directionsUrl ? (
          <LinkButton external href={directionsUrl} variant="outline">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {t("directions")}
          </LinkButton>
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
