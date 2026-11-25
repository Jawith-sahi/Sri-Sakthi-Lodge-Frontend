import { cn } from "@/lib/utils/cn";

const TONES = {
  gold: "bg-accent-50 text-accent-700 ring-accent-400/30 font-semibold",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/30 font-semibold",
  blue: "bg-[#102B50]/10 text-[#102B50] ring-[#102B50]/25 font-semibold",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/25 font-semibold",
  gray: "bg-slate-100 text-slate-700 ring-slate-200 font-medium",
  red: "bg-rose-50 text-rose-700 ring-rose-600/25 font-semibold",
};

/** Colour is never the only signal: the status always appears as text. */
export function StatusBadge({ tone = "gray", children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset tracking-wide",
        TONES[tone] || TONES.gray,
        className
      )}
    >
      {children}
    </span>
  );
}

/** Convenience: badge from a { value: { label, tone } } map. */
export function MetaBadge({ value, meta }) {
  const item = meta[String(value)] || { label: String(value ?? "—"), tone: "gray" };
  return <StatusBadge tone={item.tone}>{item.label}</StatusBadge>;
}
