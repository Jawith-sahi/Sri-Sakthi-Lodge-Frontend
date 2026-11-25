"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { cn } from "@/lib/utils/cn";

/**
 * Premium Responsive Data Table for Sri Shakthi Lodge Admin.
 *  - ≥ md: full responsive luxury table with Royal Blue / Gold styling
 *  - < md: elegant mobile cards
 * Preserves all columns, sort, pagination, and row-click handlers.
 */
export function DataTable({
  columns,
  rows,
  rowKey = "id",
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "Nothing here yet",
  emptyBody,
  emptyAction,
  page = 1,
  pageSize = 10,
  totalCount = 0,
  onPageChange,
  onPageSizeChange,
  sort,
  onSortChange,
  onRowClick,
  caption,
}) {
  if (error) {
    return (
      <ErrorState
        title="We could not load this list"
        body={error}
        action={
          onRetry ? (
            <Button variant="outline" onClick={onRetry}>
              Try again
            </Button>
          ) : null
        }
      />
    );
  }

  if (!loading && (!rows || rows.length === 0)) {
    return <EmptyState title={emptyTitle} body={emptyBody} action={emptyAction} />;
  }

  const cell = (col, row) => (col.render ? col.render(row) : (row[col.key] ?? "—"));

  const toggleSort = (col) => {
    if (!col.sortable || !onSortChange) return;
    const dir = sort?.key === col.key && sort.dir === "asc" ? "desc" : "asc";
    onSortChange({ key: col.key, dir });
  };

  const hasRows = rows && rows.length > 0;

  return (
    <div className="relative space-y-4" aria-busy={loading || undefined}>
      {/* Top subtle luxury loading bar when fetching while keeping rows */}
      {loading && hasRows ? (
        <div className="absolute -top-1 left-0 right-0 z-10 h-0.5 overflow-hidden rounded-full bg-line">
          <div className="h-full w-full bg-gold-gradient animate-[shimmer_1.2s_infinite]" />
        </div>
      ) : null}

      {/* Desktop / tablet view */}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white shadow-card md:block">
        <table className="min-w-full divide-y divide-line text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="bg-[#102B50] text-[#E4C987] text-left text-xs font-semibold uppercase tracking-wider">
            <tr>
              {columns.map((col) => {
                const active = sort?.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={cn("px-4 py-3.5 select-none", col.className)}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#E4C987] uppercase tracking-wider hover:text-white transition-colors"
                      >
                        {col.header}
                        {active ? (
                          sort.dir === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-40 hover:opacity-100 transition-opacity" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={cn("divide-y divide-line/70 transition-opacity duration-150", loading && hasRows ? "opacity-60" : "opacity-100")}>
            {loading && !hasRows
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-4">
                        <Skeleton className="h-4 w-full max-w-32" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={row[rowKey]}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "transition-colors",
                      onRowClick ? "cursor-pointer hover:bg-primary-50/50" : "hover:bg-surface/50"
                    )}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={cn("px-4 py-3.5 align-middle text-ink font-normal", col.className)}>
                        {cell(col, row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Phones / Mobile view */}
      <ul className={cn("space-y-3.5 md:hidden transition-opacity duration-150", loading && hasRows ? "opacity-60" : "opacity-100")}>
        {loading && !hasRows
          ? Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="rounded-2xl border border-line bg-white p-4 space-y-3 shadow-sm">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </li>
            ))
          : rows.map((row) => {
              const primary = columns.find((c) => c.primary) || columns[0];
              return (
                <li
                  key={row[rowKey]}
                  className="rounded-2xl border border-line bg-white p-4.5 shadow-sm transition-all hover:border-accent-300/40"
                >
                  <div
                    className={cn(
                      "font-semibold text-primary-900 border-b border-line/60 pb-2 mb-3 break-words min-w-0",
                      onRowClick && "cursor-pointer hover:text-accent-600"
                    )}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {cell(primary, row)}
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                    {columns
                      .filter((c) => c !== primary && !c.hideOnMobile)
                      .map((col) => (
                        <div key={col.key} className="contents">
                          <dt className="text-xs uppercase tracking-wider text-muted font-medium pt-0.5">{col.header}</dt>
                          <dd className="text-right text-ink font-medium break-words min-w-0">{cell(col, row)}</dd>
                        </div>
                      ))}
                  </dl>
                </li>
              );
            })}
      </ul>

      {/* Pagination */}
      {onPageChange && totalCount > 0 ? (
        <div className="pt-2">
          <Pagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            disabled={loading}
          />
        </div>
      ) : null}
    </div>
  );
}
