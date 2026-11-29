"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgePercent, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FilterBar, FilterSelect } from "@/components/admin/FilterBar";
import { Button, LinkButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAdminList } from "@/hooks/useAdminList";
import { adminListRooms, deleteRoom, setRoomActive } from "@/lib/api/rooms.api";
import { adminListOffers } from "@/lib/api/offers.api";
import { formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

export function RoomsList() {
  const list = useAdminList(adminListRooms);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    let alive = true;
    adminListOffers()
      .then((items) => {
        if (alive) {
          const list = Array.isArray(items) ? items : (items?.items || []);
          setOffers(list);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const columns = [
    {
      key: "name",
      header: "Room Type",
      primary: true,
      render: (r) => {
        const displayName = pick(r.name, "en") || r.nameEn || "";
        const hasName = displayName.trim().length > 0;
        return (
          <Link
            href="/admin/rooms/edit"
            onClick={() => {
              if (typeof window !== "undefined") sessionStorage.setItem("admin_edit_room_key", String(r.id));
            }}
            className="font-semibold text-primary hover:underline flex items-center gap-1.5 cursor-pointer text-left"
          >
            {hasName ? (
              displayName
            ) : (
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <span aria-hidden="true">⚠</span>
                <span>Unnamed room</span>
                <span className="text-xs font-normal text-muted">(click to edit)</span>
              </span>
            )}
          </Link>
        );
      },
    },
    {
      key: "isAc",
      header: "A/C Type",
      render: (r) => (
        <span className={r.isAc ? "font-medium text-primary-900" : "text-muted"}>
          {r.isAc ? "A/C" : "Non-A/C"}
        </span>
      ),
    },
    {
      key: "maxOccupancy",
      header: "Capacity",
      render: (r) => (r.maxOccupancy ? `${r.maxOccupancy} Guests` : "—"),
    },
    {
      key: "totalUnits",
      header: "Total Units",
      hideOnMobile: true,
      render: (r) => {
        if (r.totalUnits != null && r.totalUnits !== "") {
          const count = Number(r.totalUnits);
          return `${count} ${count === 1 ? "Unit" : "Units"}`;
        }
        return "—";
      },
    },
    {
      key: "roomNumbers",
      header: "Room Numbers",
      render: (r) => {
        const raw = r.roomNumbers;
        const nums = Array.isArray(raw)
          ? raw
          : typeof raw === "string" && raw.trim()
          ? raw.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
        if (!nums || nums.length === 0) {
          return (
            <Link
              href="/admin/rooms/edit"
              onClick={() => {
                if (typeof window !== "undefined") sessionStorage.setItem("admin_edit_room_key", String(r.id));
              }}
              className="inline-flex items-center text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded border border-amber-200 transition-colors cursor-pointer"
            >
              + Set Room Numbers
            </Link>
          );
        }
        return (
          <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
            {nums.map((num, idx) => (
              <span
                key={`rn-${num}-${idx}`}
                className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-mono font-semibold bg-slate-100 text-slate-800 border border-slate-200"
              >
                {num}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: "startingPrice",
      header: "Tariff / Night",
      render: (r) => {
        const originalPrice = Number(r.startingPrice) || 0;
        const price = formatINR(originalPrice);
        const roomOffer = offers.find((o) => Number(o.roomId) === Number(r.id) && o.isPublished !== false);
        if (!price || originalPrice <= 0) {
          return (
            <Link
              href="/admin/rooms/edit"
              onClick={() => {
                if (typeof window !== "undefined") sessionStorage.setItem("admin_edit_room_key", String(r.id));
              }}
              className="inline-flex items-center text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200 transition-colors cursor-pointer"
            >
              Set Tariff
            </Link>
          );
        }

        if (roomOffer && (roomOffer.discountPercent > 0 || roomOffer.offerPrice)) {
          const customerPrice =
            roomOffer.offerPrice != null && Number(roomOffer.offerPrice) > 0
              ? Number(roomOffer.offerPrice)
              : Math.round(originalPrice * (1 - (Number(roomOffer.discountPercent) || 0) / 100));
          return (
            <div className="flex flex-col">
              <span className="text-xs line-through text-muted">{price}</span>
              <span className="font-bold text-emerald-700">{formatINR(customerPrice)}</span>
              <span className="text-[10px] text-muted">/ night</span>
            </div>
          );
        }

        return (
          <div className="flex flex-col">
            <span className="font-semibold text-primary-900">{price}</span>
            <span className="text-[11px] text-muted">/ night</span>
          </div>
        );
      },
    },
    {
      key: "offer",
      header: "Special Offer",
      render: (r) => {
        const roomOffer = offers.find((o) => Number(o.roomId) === Number(r.id) && o.isPublished !== false);
        if (!roomOffer) {
          return <span className="text-xs text-muted">None</span>;
        }
        const originalPrice = Number(r.startingPrice) || 0;
        const customerPrice =
          roomOffer.offerPrice != null && Number(roomOffer.offerPrice) > 0
            ? Number(roomOffer.offerPrice)
            : Math.round(originalPrice * (1 - (Number(roomOffer.discountPercent) || 0) / 100));

        return (
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300 text-xs w-fit">
              <BadgePercent className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              {roomOffer.discountPercent > 0 ? `${roomOffer.discountPercent}% OFF` : pick(roomOffer.title, "en")}
            </span>
            <span className="text-[11px] font-medium text-emerald-800">
              Customer: {formatINR(customerPrice)}
            </span>
          </div>
        );
      },
    },
    {
      key: "isActive",
      header: "Status",
      render: (r) => <StatusBadge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "Active" : "Inactive"}</StatusBadge>,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (r) => {
        const labelName = pick(r.name, "en") || r.nameEn || r.slug || `Room #${r.id}`;
        return (
          <div className="flex justify-end items-center gap-1">
            <div className="relative group inline-flex">
              <Link
                href="/admin/rooms/edit"
                onClick={() => {
                  if (typeof window !== "undefined") sessionStorage.setItem("admin_edit_room_key", String(r.id));
                }}
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-black/5 text-muted hover:text-ink transition-colors"
                title="Edit"
                aria-label={`Edit ${labelName}`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-[#102B50] px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30">
                Edit
                <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#102B50]" />
              </span>
            </div>

            <div className="relative group inline-flex">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setToggling(r)}
                title={r.isActive ? "Deactivate" : "Activate"}
                aria-label={`${r.isActive ? "Deactivate" : "Activate"} ${labelName}`}
              >
                <Power className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-[#102B50] px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30">
                {r.isActive ? "Deactivate" : "Activate"}
                <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#102B50]" />
              </span>
            </div>

            <div className="relative group inline-flex">
              <Button
                variant="ghost"
                size="sm"
                disabled={Boolean(r.isActive)}
                onClick={() => {
                  if (r.isActive) {
                    toast.info("Active rooms cannot be deleted. Please deactivate the room first.");
                    return;
                  }
                  setDeleting(r);
                }}
                className={r.isActive ? "opacity-30 cursor-not-allowed text-muted" : "text-danger-600 hover:text-danger-700 hover:bg-danger-50"}
                title={r.isActive ? "Active rooms cannot be deleted. Deactivate first." : "Delete inactive room (Soft delete)"}
                aria-label={r.isActive ? `Cannot delete active room ${labelName}` : `Delete inactive room ${labelName}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30 ${r.isActive ? "bg-[#102B50]" : "bg-danger-700"}`}>
                {r.isActive ? "Deactivate to delete" : "Soft delete"}
                <span className={`absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent ${r.isActive ? "border-t-[#102B50]" : "border-t-danger-700"}`} />
              </span>
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Rooms"
        description="Room types guests can book. Prices come from Tariffs."
        actions={
          <LinkButton plain href="/admin/rooms/new">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add room
          </LinkButton>
        }
      />
      <FilterBar
        q={list.q}
        onQChange={list.setQ}
        onReset={list.resetFilters}
        hasActiveFilters={Boolean(list.filters.status)}
        placeholder="Search rooms…"
      >
        <FilterSelect
          id="room-status"
          label="Status"
          value={list.filters.status || ""}
          onChange={(v) => list.setFilter("status", v)}
          options={[
            { value: "", label: "All" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={list.rows}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        page={list.page}
        pageSize={list.pageSize}
        totalCount={list.totalCount}
        onPageChange={list.setPage}
        onPageSizeChange={list.setPageSize}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="No rooms yet"
        emptyBody='Use "Add room" to create the first room type.'
        caption="Rooms"
      />

      <ConfirmDialog
        open={Boolean(toggling)}
        onClose={() => setToggling(null)}
        title={toggling?.isActive ? "Deactivate this room?" : "Activate this room?"}
        message={
          toggling?.isActive
            ? "Guests will no longer be able to see or book this room type. Existing bookings are not changed."
            : "Guests will be able to see and book this room type again."
        }
        confirmLabel={toggling?.isActive ? "Deactivate" : "Activate"}
        danger={Boolean(toggling?.isActive)}
        onConfirm={async () => {
          await setRoomActive(toggling.id, !toggling.isActive);
          toast.success("Room updated.");
          list.reload();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={deleting ? `Delete "${pick(deleting.name, "en") || deleting.nameEn || deleting.slug}"?` : "Delete this room?"}
        message="This will soft-delete this room. It will be removed from your rooms list and hidden from all public views while preserving booking history and financial records."
        confirmLabel="Soft Delete"
        danger
        onConfirm={async () => {
          await deleteRoom(deleting.id);
          toast.success("Room soft-deleted successfully.");
          list.reload();
        }}
      />
    </>
  );
}
