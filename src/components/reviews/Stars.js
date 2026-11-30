import { Star } from "lucide-react";

export function Stars({ rating, label, className = "", starClassName = "h-3.5 w-3.5 sm:h-4 sm:w-4" }) {
  const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={label}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={
            i < value
              ? `${starClassName} fill-[#C6A052] text-[#C6A052]`
              : `${starClassName} text-[#C6A052]/25`
          }
        />
      ))}
    </span>
  );
}
