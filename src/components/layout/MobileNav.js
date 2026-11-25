"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, MessageCircle, Phone, Search, Sparkles, X, MapPin } from "lucide-react";
import { Drawer } from "@/components/ui/Modal";
import { BrandMark } from "@/components/layout/BrandMark";
import { NavLinks } from "@/components/layout/NavLinks";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { BookNowButton, FindBookingButton } from "@/components/ui/LuxuryButtons";
import { Link } from "@/i18n/navigation";

/** Slide-out luxury menu for phones/tablets. Premium royal navy & gold branding with comfortable touch targets. */
export function MobileNav({ phoneTel, whatsappUrl }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("openMenu")}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="group relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#C6A052]/40 bg-white/5 text-[#E4C987] hover:border-[#F3DE9E] hover:bg-[#C6A052]/20 hover:text-white transition-all duration-200 active:scale-95 xl:hidden shadow-sm shrink-0"
      >
        <Menu className="h-5 w-5 sm:h-6 sm:w-6 transition-transform group-hover:scale-105" aria-hidden="true" />
      </button>

      <Drawer
        open={open}
        onClose={close}
        hideHeader
        side="right"
        style={{ backgroundColor: "#0E2442" }}
        className="bg-[#0E2442] text-white border-l border-[#C6A052]/30 shadow-2xl focus:outline-none"
      >
        <div
          style={{ backgroundColor: "#0E2442" }}
          className="flex h-full flex-col bg-[#0E2442] text-white select-none"
        >
          {/* Brand Header */}
          <div className="flex items-center justify-between border-b border-[#1C4675] px-4 sm:px-5 py-3.5 bg-[#0A1B33] shrink-0">
            <BrandMark priority light />
            <button
              type="button"
              onClick={close}
              aria-label={t("closeMenu")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6A052]/40 bg-[#163863] text-[#E4C987] hover:bg-[#C6A052] hover:text-[#102B50] hover:border-[#F3DE9E] transition-all duration-200 active:scale-95 shadow-md"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Navigation Links Body */}
          <div
            style={{ scrollbarWidth: "none" }}
            className="flex-1 overflow-y-auto px-3.5 py-3 space-y-1 bg-[#0E2442] [&::-webkit-scrollbar]:hidden"
          >
            <div className="mb-2 flex items-center justify-between px-1.5 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6A052]">
                {t("menu") || "Navigation"}
              </span>
              <span className="h-[1px] flex-1 bg-gradient-to-r from-[#C6A052]/40 to-transparent ml-3" />
            </div>
            <nav aria-label={t("mainNavigation")}>
              <NavLinks orientation="vertical" onNavigate={close} />
            </nav>
          </div>

          {/* Bottom Actions Footer */}
          <div className="border-t border-[#1C4675] bg-[#0A1B33] p-4 space-y-2.5 shrink-0 shadow-lg">
            {/* Primary Book Now CTA */}
            <BookNowButton
              href="/booking"
              onClick={close}
              fullWidth
              size="md"
            >
              {t("bookNow")}
            </BookNowButton>

            {/* Quick Contact Grid */}
            <div className="grid grid-cols-2 gap-2">
              {phoneTel ? (
                <a
                  href={`tel:${phoneTel}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C6A052]/50 bg-gradient-to-r from-[#0E2442] to-[#14355E] py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-[#F3DE9E] hover:border-[#F3DE9E] hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <Phone className="h-3.5 w-3.5 text-[#E4C987] shrink-0" aria-hidden="true" />
                  <span className="truncate">{t("callNow") || "Call Now"}</span>
                </a>
              ) : null}

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-[#0B2E24] py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:border-emerald-400 hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t("whatsapp") || "WhatsApp"}</span>
                </a>
              ) : null}
            </div>

            {/* Find Booking */}
            <FindBookingButton
              href="/booking/lookup"
              onClick={close}
              fullWidth
              size="sm"
            >
              {t("findBooking")}
            </FindBookingButton>

            {/* Language Switcher Bar */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-slate-300">{t("language")}</span>
              <LanguageSwitcher />
            </div>

            {/* Location Tag */}
            <div className="pt-1 flex items-center justify-center gap-1 text-[11px] text-slate-400 font-medium">
              <MapPin className="h-3 w-3 text-[#C6A052]" />
              <span>Kanyakumari Beach, Tamil Nadu</span>
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
