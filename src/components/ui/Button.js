import NextLink from "next/link";
import { Link as IntlLink } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { Spinner } from "@/components/ui/Spinner";

const VARIANTS = {
  primary: "bg-[#102B50] text-white hover:bg-[#1C4675] focus-visible:outline-accent-500 shadow-sm",
  accent: "bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] text-[#102B50] font-sans font-black uppercase tracking-wider shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.04] hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)] active:translate-y-0 active:scale-[0.98]",
  gold: "bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] text-[#102B50] font-sans font-black uppercase tracking-wider shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.04] hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)] active:translate-y-0 active:scale-[0.98]",
  outline: "border border-line hover:border-accent-500 bg-white text-primary-900 hover:bg-primary-50/50 transition-colors",
  ghost: "text-primary-900 hover:bg-primary-50 hover:text-accent-700 transition-colors",
  danger: "bg-danger-600 text-white hover:bg-danger-700 shadow-sm",
  success: "bg-success-600 text-white hover:bg-success-700 shadow-sm",
  light: "bg-white/95 text-primary-900 hover:bg-white hover:text-accent-700 shadow-sm transition-all",
};

const SIZES = {
  sm: "min-h-9 px-3.5 text-xs font-semibold gap-1.5",
  md: "min-h-11 px-4 text-sm font-medium gap-2",
  lg: "min-h-12 px-6 text-base font-semibold gap-2.5",
};

export function buttonClasses({ variant = "primary", size = "md", className, fullWidth } = {}) {
  const isAccent = variant === "accent" || variant === "gold";
  return cn(
    "inline-flex items-center justify-center rounded-xl transition-all duration-150",
    "disabled:cursor-not-allowed disabled:opacity-60 select-none",
    !isAccent && "font-medium",
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    fullWidth && "w-full",
    className
  );
}

export function Button({ variant, size, fullWidth, loading = false, disabled, className, children, type = "button", ...props }) {
  const isDarkBg = variant === "primary" || variant === "danger" || variant === "success";
  return (
    <button
      type={type}
      suppressHydrationWarning
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className, fullWidth })}
      {...props}
    >
      {loading && (
        <Spinner
          className="h-4 w-4"
          variant={isDarkBg ? "white" : "gold"}
        />
      )}
      {children}
    </button>
  );
}

/**
 * Link styled as a button.
 *  - default: locale-aware link for public pages
 *  - plain:   next/link (admin, which is not locale-prefixed)
 *  - external: <a> (tel:, wa.me, maps…)
 */
export function LinkButton({ href, variant, size, fullWidth, className, plain, external, children, ...props }) {
  const classes = buttonClasses({ variant, size, className, fullWidth });
  if (external) {
    const isWeb = /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={classes}
        {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }
  const Component = plain ? NextLink : IntlLink;
  return (
    <Component href={href} className={classes} {...props}>
      {children}
    </Component>
  );
}
