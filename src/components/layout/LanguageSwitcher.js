"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { LOCALE_LABELS } from "@/constants/locales";
import { cn } from "@/lib/utils/cn";

/**
 * Premium segmented pill language toggle (English / தமிழ்).
 * Features smooth hover transitions, distinct active highlighting, tactile feedback,
 * and maintains Next.js locale routing and persistence.
 */
export function LanguageSwitcher({ className }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "h-8 xl:h-8.5 2xl:h-9.5 items-center rounded-full border border-[#C6A052]/50 bg-[#0B1E38]/90 p-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.3)] backdrop-blur-md select-none transition-all duration-300 shrink-0",
        className?.includes("hidden") ? "" : "inline-flex",
        className
      )}
    >
      {routing.locales.map((code) => {
        const active = code === locale;
        const meta = LOCALE_LABELS[code];
        const displayName = meta.name; // "English" or "தமிழ்"

        return (
          <Link
            key={code}
            href={pathname}
            locale={code}
            hrefLang={meta.htmlLang}
            lang={meta.htmlLang}
            aria-current={active ? "true" : undefined}
            aria-label={meta.name}
            style={{
              fontFamily:
                code === "ta"
                  ? "var(--font-tamil), var(--font-sans)"
                  : "var(--font-manrope), var(--font-sans)",
            }}
            onClick={(event) => {
              event.preventDefault();
              if (active) return;
              startTransition(() => {
                router.replace(`${pathname}${window.location.search}`, { locale: code });
              });
            }}
            className={cn(
              "relative inline-flex h-6.5 xl:h-7 2xl:h-8 items-center justify-center rounded-full px-2 xl:px-2.5 2xl:px-3 text-[10.5px] xl:text-[11px] 2xl:text-xs tracking-wide transition-all duration-200 ease-out whitespace-nowrap leading-none",
              active
                ? "bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] font-black text-[#102B50] shadow-[0_2px_10px_rgba(198,160,82,0.45)] hover:brightness-105"
                : "font-semibold text-[#E4C987]/80 hover:bg-[#C6A052]/20 hover:text-white"
            )}
          >
            <span className="relative drop-shadow-xs leading-none py-0.5">
              {displayName}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
