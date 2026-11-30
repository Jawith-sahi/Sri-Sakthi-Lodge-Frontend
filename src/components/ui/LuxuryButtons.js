"use client";

import { Sparkles, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

/**
 * Universal Luxury "Book Now" Button
 * Mirrors the exact visual identity, gold gradient, shimmer sweep,
 * rotate-scale sparkles icon, and luminous glow of the header Book Now button.
 */
export function BookNowButton({
  href = "/booking",
  onClick,
  children,
  className,
  size = "md",
  fullWidth = false,
  showIcon = true,
  ...props
}) {
  const sizeClasses = {
    sm: "h-9 px-3.5 py-1.5 text-[11px]",
    md: "h-10 xl:h-11 px-4 xl:px-5 py-2 text-xs",
    lg: "h-12 px-6 py-2.5 text-sm",
  }[size] || "h-10 px-4 py-2 text-xs";

  const sharedClasses = cn(
    "group relative select-none items-center justify-center gap-2 overflow-hidden rounded-xl",
    "bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052]",
    "font-black uppercase tracking-wider text-[#102B50]",
    "shadow-[0_4px_14px_rgba(198,160,82,0.35)]",
    "transition-all duration-300 ease-out",
    "hover:-translate-y-0.5 hover:scale-[1.04]",
    "hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426]",
    "hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)]",
    "active:translate-y-0 active:scale-[0.98]",
    "inline-flex shrink-0 whitespace-nowrap cursor-pointer",
    sizeClasses,
    fullWidth && "w-full",
    className
  );

  const innerContent = (
    <>
      {showIcon && (
        <Sparkles
          className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0 text-[#102B50] transition-all duration-300 ease-out group-hover:rotate-90 group-hover:scale-125 group-hover:text-[#061426]"
          aria-hidden="true"
        />
      )}
      <span className="relative font-black tracking-wider drop-shadow-xs whitespace-nowrap">
        {children || "BOOK NOW"}
      </span>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={sharedClasses} {...props}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClasses} {...props}>
      {innerContent}
    </button>
  );
}

/**
 * Universal Luxury "Find My Booking" Button
 * Matches header hover physics (lift, scale, shimmer sweep, luminous glow),
 * styled in royal navy with gold accent border and luminous gold typography.
 */
export function FindBookingButton({
  href = "/booking/lookup",
  onClick,
  children,
  className,
  size = "md",
  fullWidth = false,
  showIcon = true,
  ...props
}) {
  const sizeClasses = {
    sm: "h-9 px-3.5 py-1.5 text-[11px]",
    md: "h-10 xl:h-11 px-4 xl:px-5 py-2 text-xs",
    lg: "h-12 px-6 py-2.5 text-sm",
  }[size] || "h-10 px-4 py-2 text-xs";

  const sharedClasses = cn(
    "group relative select-none items-center justify-center gap-2 overflow-hidden rounded-xl",
    "border-2 border-[#C6A052]/80 bg-gradient-to-r from-[#0E2442] via-[#14355E] to-[#0E2442]",
    "font-bold uppercase tracking-wider text-[#F3DE9E]",
    "shadow-[0_4px_14px_rgba(14,36,66,0.35)]",
    "transition-all duration-300 ease-out",
    "hover:-translate-y-0.5 hover:scale-[1.04]",
    "hover:border-[#F3DE9E] hover:from-[#1A3F6E] hover:via-[#245796] hover:to-[#1A3F6E] hover:text-white",
    "hover:shadow-[0_0_30px_rgba(198,160,82,0.65),0_6px_20px_rgba(16,43,80,0.5)]",
    "active:translate-y-0 active:scale-[0.98]",
    "inline-flex shrink-0 whitespace-nowrap cursor-pointer",
    sizeClasses,
    fullWidth && "w-full",
    className
  );

  const innerContent = (
    <>
      {showIcon && (
        <Search
          className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0 text-[#E4C987] transition-all duration-300 ease-out group-hover:rotate-12 group-hover:scale-125 group-hover:text-white"
          aria-hidden="true"
        />
      )}
      <span className="relative drop-shadow-xs whitespace-nowrap">
        {children || "FIND MY BOOKING"}
      </span>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={sharedClasses} {...props}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClasses} {...props}>
      {innerContent}
    </button>
  );
}

