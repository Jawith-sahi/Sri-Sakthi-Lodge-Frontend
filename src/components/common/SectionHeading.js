import { cn } from "@/lib/utils/cn";

/** Consistent luxury section title. `as` lets the page choose h1 (once per page) or h2. */
export function SectionHeading({ title, subtitle, as: Tag = "h2", align = "left", className, id }) {
  return (
    <div className={cn("mb-10 sm:mb-12", align === "center" && "text-center", className)}>
      <Tag
        id={id}
        className={cn(
          "font-serif text-3xl font-medium tracking-tight text-primary-950 sm:text-4xl lg:text-[2.6rem] leading-tight",
          Tag === "h1" && "sm:text-5xl"
        )}
      >
        {title}
      </Tag>
      <div
        className={cn(
          "mt-3.5 flex items-center gap-2",
          align === "center" ? "justify-center" : "justify-start"
        )}
        aria-hidden="true"
      >
        <span className="h-[2px] w-12 rounded-full bg-gradient-to-r from-accent-500 to-accent-300" />
        <span className="h-1.5 w-1.5 rotate-45 bg-accent-500" />
        <span className="h-[2px] w-6 rounded-full bg-accent-300/60" />
      </div>
      {subtitle ? (
        <p className={cn("mt-4 max-w-2xl text-base text-muted/90 font-light leading-relaxed", align === "center" && "mx-auto")}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
