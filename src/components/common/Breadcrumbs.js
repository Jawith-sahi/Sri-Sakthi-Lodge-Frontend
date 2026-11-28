import { ChevronRight, Home } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** Visible breadcrumb trail. Pair with breadcrumbJsonLd() for structured data. items: [{ name, href? }] */
export function Breadcrumbs({ items, label = "Breadcrumb" }) {
  return (
    <nav aria-label={label} className="container-page py-3.5 sm:py-4">
      <ol className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-xl border border-[#C6A052]/30 bg-[#0B1E38]/90 px-3 sm:px-4 py-2 text-xs sm:text-sm backdrop-blur-md shadow-[0_2px_10px_rgba(3,10,24,0.3)]">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          const isHome = i === 0;
          return (
            <li key={item.name} className="inline-flex items-center gap-1.5 sm:gap-2">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-[#E4C987] transition-colors"
                >
                  {isHome ? <Home className="h-3.5 w-3.5 text-[#C6A052] shrink-0" aria-hidden="true" /> : null}
                  <span>{item.name}</span>
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className="font-bold text-[#F3DE9E] tracking-wide"
                >
                  {item.name}
                </span>
              )}
              {!last ? (
                <ChevronRight className="h-3.5 w-3.5 text-[#C6A052]/70 shrink-0" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
