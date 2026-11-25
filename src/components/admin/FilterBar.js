"use client";

import { Search, X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Premium Luxury Search box + filter controls in one responsive row.
 * Features an instant clear 'x' button, gold focus rings, and responsive wrapping.
 */
export function FilterBar({
  q,
  onQChange,
  onReset,
  hasActiveFilters = false,
  placeholder = "Search…",
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "mb-5 flex flex-wrap items-end gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-sm transition-all",
        className
      )}
    >
      <div className="w-full sm:min-w-56 sm:flex-1">
        <label htmlFor="admin-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
          Search
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors"
            aria-hidden="true"
          />
          <input
            id="admin-search"
            type="text"
            value={q || ""}
            onChange={(e) => onQChange(e.target.value)}
            placeholder={placeholder}
            className="min-h-11 w-full rounded-xl border border-line bg-surface/40 pl-10 pr-9 text-sm text-ink transition-all placeholder:text-muted/60 focus:border-accent-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-300/30"
          />
          {q ? (
            <button
              type="button"
              onClick={() => onQChange("")}
              aria-label="Clear search text"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-line hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {children}

      {onReset && (hasActiveFilters || q) ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-3.5 text-xs font-semibold text-muted hover:border-accent-500 hover:text-primary-900 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      ) : null}
    </div>
  );
}

export function FilterSelect({ id, label, value, onChange, options, className }) {
  return (
    <div className={cn("w-full sm:w-auto sm:min-w-36", className)}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-xl border border-line bg-surface/40 px-3.5 text-sm text-ink transition-all focus:border-accent-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-300/30"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterDate({ id, label, value, onChange, min, max, className }) {
  return (
    <div className={cn("w-full sm:w-auto sm:min-w-36", className)}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value || ""}
        min={min || undefined}
        max={max || undefined}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-xl border border-line bg-surface/40 px-3.5 text-sm text-ink transition-all focus:border-accent-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-300/30"
      />
    </div>
  );
}
