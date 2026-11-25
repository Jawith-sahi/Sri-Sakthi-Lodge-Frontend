import { cn } from "@/lib/utils/cn";

/** Page section with refined powder-blue rhythm. tone="muted" gives deeper powder-blue contrast, tone="canvas" uses soft base. */
export function Section({ tone = "canvas", className, children, id, labelledBy }) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "py-12 sm:py-16 transition-colors",
        tone === "canvas" && "bg-[#EAF0F8]",
        tone === "muted" && "bg-[#DFE9F4]",
        tone === "soft" && "bg-[#F2F6FB]",
        tone === "white" && "bg-white",
        className
      )}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}
