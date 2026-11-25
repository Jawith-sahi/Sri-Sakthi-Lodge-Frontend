import { TableSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 skeleton rounded-lg" />
      <TableSkeleton rows={8} cols={6} />
    </div>
  );
}

