import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { lodge } from "@/config/lodge";
import { cn } from "@/lib/utils/cn";

/**
 * Logo + name with luxury gold emblem ring and serif typography.
 * Natural aspect ratio with object-contain prevents any clipping, cropping, or distortion.
 */
export function BrandMark({ light = false, className, priority = false }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 transition-transform duration-200 shrink-0 select-none min-w-0",
        className
      )}
      aria-label={`${lodge.name} – home`}
    >
      <div className="relative shrink-0 flex items-center justify-center h-8.5 w-8.5 sm:h-10 sm:w-10 xl:h-11 xl:w-11">
        <Image
          src="/logo-small.png"
          alt={lodge.name}
          width={44}
          height={44}
          priority={priority}
          className="h-8.5 w-8.5 sm:h-10 sm:w-10 xl:h-11 xl:w-11 shrink-0 object-contain drop-shadow-md"
        />
      </div>
      <div className="flex flex-col leading-tight shrink-0">
        <span
          className={cn(
            "font-serif text-sm sm:text-base xl:text-lg 2xl:text-xl font-bold tracking-tight transition-colors whitespace-nowrap leading-none",
            light ? "text-white" : "text-white"
          )}
        >
          {lodge.name}
        </span>
        <span className="text-[0.52rem] sm:text-[0.58rem] xl:text-[0.62rem] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] xl:tracking-[0.2em] text-[#C6A052] whitespace-nowrap hidden sm:block mt-1 leading-none">
          KANYAKUMARI · TAMIL NADU
        </span>
      </div>
    </Link>
  );
}
