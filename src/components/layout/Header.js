import { getTranslations } from "next-intl/server";
import { Phone, Search, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { NavLinks } from "@/components/layout/NavLinks";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { MobileNav } from "@/components/layout/MobileNav";
import { Link } from "@/i18n/navigation";
import { getPrimaryPhone, getWhatsAppUrl } from "@/config/lodge";
import { loadContent } from "@/lib/content";

export async function Header() {
  const [t, content] = await Promise.all([
    getTranslations("nav"),
    loadContent(),
  ]);
  const phone = getPrimaryPhone(content);
  const whatsappUrl = getWhatsAppUrl(content);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1C4675] bg-[#102B50] text-white shadow-lg transition-all overflow-x-clip">
      <div className="w-full max-w-[1560px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 xl:px-6 2xl:px-8 flex h-16 sm:h-20 items-center justify-between gap-2 lg:gap-3 xl:gap-3 2xl:gap-4 min-w-0">
        <BrandMark priority light />

        <nav
          aria-label={t("mainNavigation")}
          className="hidden xl:flex items-center justify-center shrink min-w-0"
        >
          <NavLinks />
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2 2xl:gap-2.5 shrink-0 min-w-0">
          <div className="hidden md:inline-flex shrink-0">
            <LanguageSwitcher />
          </div>

          {/* Find Booking (Laptop & Desktop) */}
          <Link
            href="/booking/lookup"
            aria-label={t("findBooking") || "Find Booking"}
            className="group relative hidden lg:inline-flex h-8 xl:h-8.5 2xl:h-9.5 select-none items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-[#C6A052]/70 bg-gradient-to-r from-[#0E2442] via-[#14355E] to-[#0E2442] px-2.5 xl:px-2.5 2xl:px-3.5 py-1.5 text-[11px] xl:text-[11px] 2xl:text-xs font-bold uppercase tracking-wider text-[#F3DE9E] shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:border-[#F3DE9E] hover:from-[#1A3F6E] hover:via-[#245796] hover:to-[#1A3F6E] hover:text-white hover:shadow-[0_0_24px_rgba(198,160,82,0.55),0_6px_16px_rgba(16,43,80,0.45)] active:translate-y-0 active:scale-[0.98] shrink-0 whitespace-nowrap leading-none"
          >
            <Search
              className="h-3.5 w-3.5 shrink-0 text-[#E4C987] transition-all duration-300 ease-out group-hover:rotate-12 group-hover:scale-110 group-hover:text-white"
              aria-hidden="true"
            />
            <span className="relative drop-shadow-xs whitespace-nowrap leading-none">
              <span className="hidden 2xl:inline">Find </span>My Booking
            </span>
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
          </Link>

          {phone ? (
            <>
              {/* Compact Phone icon button on laptop (xl), full text button on wide desktop (2xl) */}
              <a
                href={`tel:${phone.tel}`}
                aria-label={t("callNow") || "Call Now"}
                title={`Call ${phone.display || phone.tel}`}
                className="group relative hidden xl:inline-flex 2xl:hidden h-8.5 w-8.5 select-none items-center justify-center overflow-hidden rounded-xl border border-[#C6A052]/70 bg-gradient-to-r from-[#0E2442] via-[#14355E] to-[#0E2442] text-[#F3DE9E] shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.05] hover:border-[#F3DE9E] hover:text-white hover:shadow-[0_0_20px_rgba(198,160,82,0.55)] active:translate-y-0 active:scale-[0.98] shrink-0"
              >
                <Phone
                  className="h-3.5 w-3.5 text-[#E4C987] transition-transform duration-300 group-hover:scale-110 group-hover:text-white"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`tel:${phone.tel}`}
                aria-label={t("callNow") || "Call Now"}
                className="group relative hidden 2xl:inline-flex h-9.5 select-none items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#C6A052]/70 bg-gradient-to-r from-[#0E2442] via-[#14355E] to-[#0E2442] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F3DE9E] shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:border-[#F3DE9E] hover:from-[#1A3F6E] hover:via-[#245796] hover:to-[#1A3F6E] hover:text-white hover:shadow-[0_0_24px_rgba(198,160,82,0.55),0_6px_16px_rgba(16,43,80,0.45)] active:translate-y-0 active:scale-[0.98] shrink-0 whitespace-nowrap leading-none"
              >
                <Phone
                  className="h-3.5 w-3.5 shrink-0 text-[#E4C987] transition-all duration-300 ease-out group-hover:-rotate-12 group-hover:scale-110 group-hover:text-white"
                  aria-hidden="true"
                />
                <span className="relative drop-shadow-xs whitespace-nowrap leading-none">
                  {t("callNow") || "Call Now"}
                </span>
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
              </a>
            </>
          ) : null}

          <Link
            href="/booking"
            className="group relative inline-flex h-8 sm:h-8.5 2xl:h-9.5 select-none items-center justify-center gap-1 sm:gap-1.5 xl:gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] px-2.5 sm:px-3.5 2xl:px-4 py-1.5 text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#102B50] shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.04] hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)] active:translate-y-0 active:scale-[0.98] shrink-0 whitespace-nowrap leading-none"
          >
            <Sparkles
              className="h-3 w-3 sm:h-3.5 sm:w-3.5 xl:h-4 xl:w-4 shrink-0 text-[#102B50] transition-all duration-300 ease-out group-hover:rotate-90 group-hover:scale-120 group-hover:text-[#061426]"
              aria-hidden="true"
            />
            <span className="relative font-black tracking-wider drop-shadow-xs whitespace-nowrap leading-none hidden sm:inline">
              {t("bookNow")}
            </span>
            <span className="relative font-black tracking-wider drop-shadow-xs whitespace-nowrap leading-none sm:hidden">
              {t("book") || t("bookNow")}
            </span>
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
          </Link>

          <MobileNav phoneTel={phone?.tel} whatsappUrl={whatsappUrl} />
        </div>
      </div>
    </header>
  );
}
