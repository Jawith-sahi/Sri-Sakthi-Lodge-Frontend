import { getTranslations } from "next-intl/server";
import { MessageCircle, Phone } from "lucide-react";
import { BookNowButton } from "@/components/ui/LuxuryButtons";
import { getPrimaryPhone, getWhatsAppUrl } from "@/config/lodge";
import { loadContent } from "@/lib/content";

/** Phone-only bottom luxury bar: Call / WhatsApp / Book Now. Hidden from tablet width up and when printing. */
export async function StickyContactBar() {
  const [t, content] = await Promise.all([
    getTranslations("nav"),
    loadContent(),
  ]);
  const phone = getPrimaryPhone(content);
  const whatsappUrl = getWhatsAppUrl(content);

  return (
    <div
      role="region"
      aria-label={t("quickContact")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#C6A052]/30 bg-[#07172c] px-3 py-2 shadow-[0_-8px_25px_rgba(3,10,24,0.6)] backdrop-blur-xl md:hidden print:hidden"
      style={{ paddingBottom: "max(0.6rem, env(safe-area-inset-bottom))", backgroundColor: "#07172c" }}
    >
      <div className="mx-auto flex max-w-lg items-center gap-2">
        {phone ? (
          <a
            href={`tel:${phone.tel}`}
            className="group relative flex-1 h-10 select-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C6A052]/45 bg-[#0D2444] px-2 text-xs font-bold uppercase tracking-wider text-[#F3DE9E] shadow-[0_2px_8px_rgba(13,36,68,0.5)] transition-all duration-200 active:scale-[0.97] hover:bg-[#143560] hover:border-[#C6A052] focus-visible:outline-none"
            aria-label={`${t("call")} ${phone.display}`}
          >
            <Phone className="h-3.5 w-3.5 text-[#E4C987] shrink-0" aria-hidden="true" />
            <span className="truncate">{t("call")}</span>
          </a>
        ) : null}
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex-1 h-10 select-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-[#062c20] px-2 text-xs font-bold uppercase tracking-wider text-emerald-200 shadow-[0_2px_8px_rgba(6,44,32,0.5)] transition-all duration-200 active:scale-[0.97] hover:bg-[#0a3f2f] hover:border-emerald-400 focus-visible:outline-none"
            aria-label={t("whatsapp")}
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{t("whatsapp")}</span>
          </a>
        ) : null}
        <BookNowButton
          href="/booking"
          className="flex-[1.25] !h-10 !px-2.5 !text-xs tracking-wider"
        >
          {t("bookNow")}
        </BookNowButton>
      </div>
    </div>
  );
}
