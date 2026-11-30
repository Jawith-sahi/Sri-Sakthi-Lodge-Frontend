"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  Home,
  Building2,
  BedDouble,
  Sparkles,
  Images,
  Compass,
  Star,
  PhoneCall,
  ChevronRight,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { PUBLIC_NAV } from "@/constants/nav";
import { cn } from "@/lib/utils/cn";

const NAV_ICONS = {
  home: Home,
  about: Building2,
  rooms: BedDouble,
  offers: Sparkles,
  gallery: Images,
  attractions: Compass,
  reviews: Star,
  contact: PhoneCall,
};

export function NavLinks({ orientation = "horizontal", onNavigate }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  if (orientation === "vertical") {
    return (
      <ul className="flex flex-col gap-2 py-1">
        {PUBLIC_NAV.map((item) => {
          const active = isActive(item.href);
          const Icon = NAV_ICONS[item.key] || Home;

          return (
            <li key={item.key} className="w-full">
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-all duration-200 select-none",
                  active
                    ? "bg-gradient-to-r from-[#C6A052] via-[#E4C987] to-[#C6A052] text-[#102B50] font-bold shadow-[0_4px_16px_rgba(198,160,82,0.35)] border border-[#F3DE9E]"
                    : "text-slate-100 hover:text-white hover:bg-[#14355E]/60 border border-transparent hover:border-[#C6A052]/30 active:bg-[#1A3F6E]"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                      active
                        ? "bg-[#102B50] text-[#E4C987] shadow-xs"
                        : "bg-[#163863]/80 border border-[#C6A052]/30 text-[#E4C987] group-hover:bg-[#C6A052]/25 group-hover:border-[#C6A052]/60 group-hover:text-[#F3DE9E]"
                    )}
                  >
                    <Icon className="h-4.5 w-4.5 stroke-[2.2]" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "text-[15px] tracking-wide leading-snug",
                      active
                        ? "font-bold text-[#102B50]"
                        : "font-semibold text-white group-hover:text-[#F3DE9E] group-hover:translate-x-0.5 transition-transform"
                    )}
                  >
                    {t(item.key)}
                  </span>
                </div>

                {active ? (
                  <span className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#102B50]/80">
                      Active
                    </span>
                    <span
                      className="flex h-2 w-2 rounded-full bg-[#102B50] ring-4 ring-[#102B50]/20"
                      aria-hidden="true"
                    />
                  </span>
                ) : (
                  <ChevronRight
                    className="h-4 w-4 text-white/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#E4C987]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  const isTamil = locale === "ta";

  return (
    <ul className="flex items-center gap-0.5 xl:gap-0.5 2xl:gap-1.5 shrink-0 select-none">
      {PUBLIC_NAV.map((item) => {
        const active = isActive(item.href);
        const label =
          item.key === "attractions" && !isTamil ? (
            <>
              <span className="hidden 2xl:inline">Nearby </span>Attractions
            </>
          ) : (
            t(item.key)
          );

        return (
          <li key={item.key} className="shrink-0">
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center justify-center transition-all duration-150 font-medium whitespace-nowrap text-center rounded-full leading-none",
                isTamil
                  ? "px-1.5 py-1 text-[11px] xl:px-2 xl:py-1 xl:text-[11.5px] 2xl:px-3 2xl:py-1.5 2xl:text-[13px] tracking-normal"
                  : "px-1.5 py-1 text-xs xl:px-2 xl:py-1 xl:text-[12px] 2xl:px-3 2xl:py-1.5 2xl:text-[13.5px] tracking-wide",
                active
                  ? "bg-gradient-to-r from-[#C6A052] to-[#E4C987] text-[#102B50] font-bold shadow-md shadow-[#C6A052]/20"
                  : "text-slate-100 hover:text-[#E4C987] hover:bg-white/5 active:bg-white/10"
              )}
            >
              <span className="relative drop-shadow-xs leading-none py-0.5">
                {label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
