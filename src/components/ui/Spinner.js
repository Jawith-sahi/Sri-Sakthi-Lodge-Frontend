import { cn } from "@/lib/utils/cn";

const SIZES = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-8 w-8",
  xl: "h-12 w-12",
};

const VARIANTS = {
  current: "text-currentColor",
  gold: "text-[#C6A052]",
  royal: "text-[#102B50]",
  white: "text-white",
};

export function Spinner({ className, size = "md", variant = "current", label }) {
  return (
    <span role={label ? "status" : undefined} className="inline-flex items-center justify-center">
      <svg
        className={cn("animate-spin", SIZES[size] || size, VARIANTS[variant], className)}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3.5" />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

/** Luxury centered loader with brand gold/blue glow and ping ring (pure visual animation, strictly zero text) */
export function LuxuryLoader({ className }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}
    >
      <div className="relative flex items-center justify-center">
        <span className="absolute h-14 w-14 rounded-full bg-accent-500/15 animate-ping" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-accent-300/40 bg-primary-950 shadow-gold-sm">
          <Spinner size="lg" variant="gold" />
        </span>
      </div>
    </div>
  );
}
