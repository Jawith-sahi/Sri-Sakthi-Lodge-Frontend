"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const DEFAULT_PAGE_SIZES = [5, 10, 20, 50];

/**
 * Premium Luxury Pagination component with:
 * - Previous/Next, First/Last buttons
 * - Dynamic page numbers with ellipsis
 * - Record count & range summary
 * - Configurable page size selector
 * - Royal Blue & Champagne Gold identity on soft blue-grey surfaces
 */
export function Pagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  disabled = false,
  className,
}) {
  const currentTotal = totalCount || 0;
  const currentSize = pageSize || 10;
  const totalPages = Math.max(1, Math.ceil(currentTotal / currentSize));

  if (currentTotal <= 0) return null;

  const from = Math.min((page - 1) * currentSize + 1, currentTotal);
  const to = Math.min(page * currentSize, currentTotal);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const delta = 1; // Number of pages to show around current page

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= page - delta && i <= page + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C6A052]/20 bg-[#F2F6FB] p-3 sm:px-5 sm:py-3.5 shadow-xs",
        className
      )}
    >
      {/* Records range display */}
      <div className="flex items-center gap-3">
        <p className="text-sm font-medium text-muted">
          Showing <span className="font-semibold text-primary-900">{from}</span>–
          <span className="font-semibold text-primary-900">{to}</span> of{" "}
          <span className="font-semibold text-primary-900">{currentTotal}</span> records
        </p>

        {/* Optional Page Size Selector */}
        {onPageSizeChange && pageSizeOptions?.length > 1 ? (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted border-l border-[#D0DEEC] pl-3">
            <span>Per page:</span>
            <select
              value={currentSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Select page size"
              className="rounded-lg border border-[#D0DEEC] bg-white px-2 py-1 text-xs font-semibold text-primary-900 focus:border-[#C6A052] focus:outline-none focus:ring-1 focus:ring-[#C6A052] disabled:opacity-50"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {/* First Page */}
        {totalPages > 3 ? (
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={disabled || page <= 1}
            aria-label="Go to first page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D0DEEC] bg-white text-primary-900 shadow-2xs transition-colors hover:border-[#C6A052] hover:bg-[#C6A052]/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        {/* Previous */}
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#D0DEEC] bg-white px-3 text-sm font-semibold text-primary-900 shadow-2xs transition-colors hover:border-[#C6A052] hover:bg-[#C6A052]/10 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Numeric Page Buttons */}
        <div className="flex items-center gap-1">
          {pages.map((p, idx) =>
            p === "..." ? (
              <span key={`dots-${idx}`} className="px-2 text-sm text-muted">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(Number(p))}
                disabled={disabled}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 text-sm font-bold transition-all disabled:opacity-50",
                  p === page
                    ? "bg-[#102B50] text-[#E4C987] shadow-sm border border-[#C6A052]/40 ring-1 ring-[#C6A052]/30"
                    : "border border-[#D0DEEC] bg-white text-primary-900 hover:border-[#C6A052] hover:bg-[#C6A052]/10"
                )}
              >
                {p}
              </button>
            )
          )}
        </div>

        {/* Next */}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#D0DEEC] bg-white px-3 text-sm font-semibold text-primary-900 shadow-2xs transition-colors hover:border-[#C6A052] hover:bg-[#C6A052]/10 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Last Page */}
        {totalPages > 3 ? (
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={disabled || page >= totalPages}
            aria-label="Go to last page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D0DEEC] bg-white text-primary-900 shadow-2xs transition-colors hover:border-[#C6A052] hover:bg-[#C6A052]/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronsRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </nav>
  );
}
