import { cn } from "@/lib/utils/cn";

export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn("skeleton rounded-md", className)} {...props} />;
}

export function RoomCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-white shadow-sm"
      aria-hidden="true"
    >
      <Skeleton className="aspect-[16/11] w-full rounded-none" />
      <div className="space-y-2 p-3 sm:space-y-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 sm:h-6 w-3/5 rounded-md" />
          <Skeleton className="h-4 sm:h-5 w-14 sm:w-16 rounded-full" />
        </div>
        <Skeleton className="h-3 sm:h-4 w-full rounded-md" />
        <Skeleton className="h-3 sm:h-4 w-4/5 rounded-md hidden sm:block" />
        <div className="flex items-center gap-2 pt-1 sm:pt-2">
          <Skeleton className="h-3 sm:h-4 w-16 sm:w-20 rounded-md" />
          <Skeleton className="h-3 sm:h-4 w-16 sm:w-20 rounded-md hidden sm:block" />
        </div>
        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2 pt-2 sm:pt-3 border-t border-line/60">
          <Skeleton className="h-8 sm:h-11 w-full sm:w-1/2 rounded-lg" />
          <Skeleton className="h-8 sm:h-11 w-full sm:w-1/2 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm" aria-hidden="true">
      <div className="border-b border-line bg-surface/80 p-4">
        <div className="flex gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1 rounded" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-line p-2">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 p-3">
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton key={c} className="h-4 flex-1 rounded" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading admin content">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <Skeleton className="h-11 w-36 rounded-lg" />
      </div>
      <Skeleton className="h-16 w-full rounded-xl" />
      <TableSkeleton rows={6} cols={5} />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-page py-12" role="status" aria-label="Loading page">
      <div className="mb-8 space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-10 w-2/5 rounded-lg" />
        <Skeleton className="h-5 w-3/5 rounded-md" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <RoomCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
