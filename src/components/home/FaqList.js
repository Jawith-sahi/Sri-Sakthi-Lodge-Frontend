import { ChevronDown } from "lucide-react";

/** Native <details> accordion: accessible, keyboard friendly and works without JavaScript. */
export function FaqList({ items }) {
  if (!items?.length) return null;
  return (
    <div className="divide-y divide-line/70 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {items.map((item) => (
        <details key={item.id} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-serif text-base sm:text-lg font-bold text-primary-950 transition-colors hover:bg-surface/60 group-open:bg-surface/40 [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-700 transition-transform group-open:rotate-180">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </summary>
          <div className="px-6 pb-5 pt-1 text-sm font-light text-muted leading-relaxed">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
