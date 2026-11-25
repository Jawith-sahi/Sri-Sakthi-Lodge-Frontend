import { getTranslations } from "next-intl/server";
import { MessageCircle, Phone, Sparkles } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { BookNowButton } from "@/components/ui/LuxuryButtons";
import { getPrimaryPhone, getWhatsAppUrl } from "@/config/lodge";

/** Phone-only bottom luxury bar: Call / WhatsApp / Book Now. Hidden from tablet width up and when printing. */
export async function StickyContactBar() {
  const t = await getTranslations("nav");
  const phone = getPrimaryPhone();
  const whatsappUrl = getWhatsAppUrl();

  return (
    <div
      role="region"
      aria-label={t("quickContact")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-accent-400/30 bg-primary-950/95 px-3 py-2.5 shadow-[0_-10px_30px_rgba(7,26,59,0.35)] backdrop-blur-xl md:hidden print:hidden"
      style={{ paddingBottom: "max(0.6rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-lg gap-2">
        {phone ? (
          <LinkButton
            external
            href={`tel:${phone.tel}`}
            variant="light"
            className="flex-1 text-xs border border-white/20 bg-white/10 text-white hover:bg-white/20"
            aria-label={`${t("call")} ${phone.display}`}
          >
            <Phone className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" /> {t("call")}
          </LinkButton>
        ) : null}
        {whatsappUrl ? (
          <LinkButton
            external
            href={whatsappUrl}
            variant="light"
            className="flex-1 text-xs border border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> {t("whatsapp")}
          </LinkButton>
        ) : null}
        <BookNowButton
          href="/booking"
          size="sm"
          className="flex-[1.4] text-xs tracking-wide"
        >
          {t("bookNow")}
        </BookNowButton>
      </div>
    </div>
  );
}
