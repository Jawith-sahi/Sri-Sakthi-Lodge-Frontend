"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { RoomCard } from "@/components/rooms/RoomCard";
import { Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { Pagination } from "@/components/ui/Pagination";

const price = (room) => {
  const n = Number(room.startingPrice);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const PAGE_SIZE = 6;

/**
 * Luxury Filters (A/C vs non-A/C, capacity) and sorting, kept in the URL (?type=ac&capacity=3&sort=price-asc)
 * The room list itself is fetched on the server and cached; filtering and pagination are instant in the browser.
 */
export function RoomsExplorer({ rooms }) {
  const t = useTranslations("rooms");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [page, setPage] = useState(1);

  const type = params.get("type") || "all";
  const capacity = Number(params.get("capacity") || 0);
  const sort = params.get("sort") || "default";

  const anyPrice = rooms.some((r) => price(r) !== null);
  const capacities = useMemo(
    () => [...new Set(rooms.map((r) => Number(r.maxOccupancy)).filter((n) => n > 0))].sort((a, b) => a - b),
    [rooms]
  );

  const setParam = (key, value) => {
    setPage(1);
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all" || value === "default" || value === "0") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const visible = useMemo(() => {
    let list = rooms.filter((r) => (type === "ac" ? r.isAc : type === "non-ac" ? !r.isAc : true));
    if (capacity) list = list.filter((r) => Number(r.maxOccupancy) >= capacity);
    if (sort === "price-asc" || sort === "price-desc") {
      const dir = sort === "price-asc" ? 1 : -1;
      // rooms without a published price always go last
      list = [...list].sort((a, b) => {
        const pa = price(a);
        const pb = price(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return (pa - pb) * dir;
      });
    }
    return list;
  }, [rooms, type, capacity, sort]);

  const pagedRooms = useMemo(() => {
    const from = (page - 1) * PAGE_SIZE;
    return visible.slice(from, from + PAGE_SIZE);
  }, [visible, page]);

  const hasFilters = type !== "all" || capacity > 0 || sort !== "default";

  return (
    <div>
      {/* Luxury Filter Console */}
      <div className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-500/10 text-accent-600">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold uppercase tracking-wider text-primary-900">
              {t("filters")}
            </span>
          </div>
          <span className="inline-flex items-center rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
            {visible.length} {visible.length === 1 ? "room" : "rooms"} available
          </span>
        </div>

        <form
          aria-label={t("filters")}
          onSubmit={(e) => e.preventDefault()}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Select name="roomType" label={t("type")} value={type} onChange={(e) => setParam("type", e.target.value)}>
            <option value="all">{t("all")}</option>
            <option value="ac">{t("ac")}</option>
            <option value="non-ac">{t("nonAc")}</option>
          </Select>
          <Select name="capacity" label={t("capacity")} value={String(capacity)} onChange={(e) => setParam("capacity", e.target.value)}>
            <option value="0">{t("anyCapacity")}</option>
            {capacities.map((n) => (
              <option key={n} value={n}>
                {t("capacityOrMore", { count: n })}
              </option>
            ))}
          </Select>
          {anyPrice ? (
            <Select name="sort" label={t("sort")} value={sort} onChange={(e) => setParam("sort", e.target.value)}>
              <option value="default">{t("sortDefault")}</option>
              <option value="price-asc">{t("sortPriceLow")}</option>
              <option value="price-desc">{t("sortPriceHigh")}</option>
            </Select>
          ) : null}
          {hasFilters ? (
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full gap-2 text-xs font-semibold"
                onClick={() => router.replace(pathname, { scroll: false })}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t("clearFilters")}
              </Button>
            </div>
          ) : null}
        </form>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {visible.length} / {rooms.length}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          title={t("noResults")}
          body={t("noResultsHint")}
          action={
            <Button variant="outline" onClick={() => router.replace(pathname, { scroll: false })}>
              {t("clearFilters")}
            </Button>
          }
        />
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {pagedRooms.map((room, index) => (
              <li key={room.id || room.slug}>
                <RoomCard room={room} priority={index < 3} />
              </li>
            ))}
          </ul>
          {visible.length > PAGE_SIZE ? (
            <div className="pt-4">
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                totalCount={visible.length}
                onPageChange={(p) => {
                  setPage(p);
                  window.scrollTo({ top: 200, behavior: "smooth" });
                }}
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
