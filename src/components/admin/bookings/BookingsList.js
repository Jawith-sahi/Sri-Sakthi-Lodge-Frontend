"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FilterBar, FilterDate, FilterSelect } from "@/components/admin/FilterBar";
import { WalkInDialog } from "@/components/admin/bookings/WalkInDialog";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import { MetaBadge } from "@/components/ui/StatusBadge";
import { BOOKING_STATUS_META, PAYMENT_STATUS_META } from "@/constants/statuses";
import { useAdminList } from "@/hooks/useAdminList";
import { saveBlob } from "@/lib/api/client";
import { adminDeleteBooking, adminListBookings } from "@/lib/api/bookings.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { exportReport } from "@/lib/api/reports.api";
import { formatDate, formatDateTimeIST, formatINR } from "@/lib/utils/format";

function escapeCsv(val) {
  if (val == null) return "";
  const str = String(val).trim();
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildBookingsCsv(bookings) {
  const headers = [
    "Booking Ref",
    "User Booking Ref",
    "Guest Name",
    "Phone",
    "Booking Via",
    "Room",
    "Room No",
    "Check-in",
    "Check-out",
    "Total (INR)",
    "Paid (INR)",
    "Payment Status",
    "Booking Status",
    "Created (IST)",
  ];

  const rows = bookings.map((b) => {
    const isWalkIn = b.source === "walk-in" || b.source === "walkin";
    const rawUtr = b.paymentRef && !b.paymentRef.startsWith("Manual") ? b.paymentRef.trim() : "";
    let cleanUtr = rawUtr ? rawUtr.replace(/^UTR:\s*/i, "") : "";
    if (!cleanUtr && b.notes) {
      const m = b.notes.match(/UTR:\s*([A-Za-z0-9_-]+)/i);
      if (m) cleanUtr = m[1];
    }
    const utr = cleanUtr ? `UTR: ${cleanUtr}` : "";
    const sourceLabel = isWalkIn ? "Walk-in" : "Online";
    const totalAmount = Number(b.totalAmount || 0);
    const paidAmount = Number(
      b.amountPaid != null
        ? b.amountPaid
        : totalAmount - Number(b.balanceAmount ?? totalAmount)
    );
    const balanceAmount = Number(
      b.balanceAmount != null ? b.balanceAmount : Math.max(0, totalAmount - paidAmount)
    );
    const isAdvance =
      !isWalkIn &&
      (b.paymentStatus === "partial" ||
        (paidAmount > 0 && (totalAmount > paidAmount || balanceAmount > 0)));

    const paymentLabel = isAdvance
      ? `Advance paid (${formatINR(paidAmount)} paid)`
      : b.paymentStatus === "paid" || (totalAmount > 0 && paidAmount >= totalAmount && balanceAmount <= 0)
      ? "Fully paid"
      : b.paymentStatus === "pending"
      ? "Pending verification"
      : "Unpaid";
    const statusLabel = BOOKING_STATUS_META[b.status]?.label || b.status || "—";
    const createdStr = formatDateTimeIST(b.createdAt, "en") || "";

    return [
      escapeCsv(b.reference),
      escapeCsv(utr),
      escapeCsv(b.guestName),
      escapeCsv(b.guestPhone || ""),
      escapeCsv(sourceLabel),
      escapeCsv(b.roomName),
      escapeCsv(b.roomNumber || ""),
      escapeCsv(b.checkIn),
      escapeCsv(b.checkOut),
      b.totalAmount ?? 0,
      b.amountPaid ?? 0,
      escapeCsv(paymentLabel),
      escapeCsv(statusLabel),
      escapeCsv(createdStr),
    ].join(",");
  });

  return "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
}

export function BookingsList() {
  const router = useRouter();
  const list = useAdminList(adminListBookings, { initialSort: { key: "createdAt", dir: "desc" } });
  const [walkIn, setWalkIn] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function exportCsv() {
    setExporting(true);
    try {
      // 1. Try server-side export report with current filters
      try {
        const { blob, filename } = await exportReport({
          type: "bookings",
          from: list.filters.from || undefined,
          to: list.filters.to || undefined,
          status: list.filters.status || undefined,
          paymentStatus: list.filters.paymentStatus || undefined,
          search: list.q || undefined,
          format: "csv",
        });
        if (blob && blob.size > 20) {
          saveBlob(blob, filename || `bookings_${new Date().toISOString().slice(0, 10)}.csv`);
          toast.success("CSV exported successfully.");
          return;
        }
      } catch (srvErr) {
        console.warn("Server export fallback triggered:", srvErr);
      }

      // 2. Client-side fetch & export of matching bookings
      let allBookings = [];
      try {
        const paged = await adminListBookings({
          page: 1,
          pageSize: 5000,
          search: list.q || undefined,
          status: list.filters.status || undefined,
          paymentStatus: list.filters.paymentStatus || undefined,
          from: list.filters.from || undefined,
          to: list.filters.to || undefined,
          sort: list.sort?.key || "createdAt",
          dir: list.sort?.dir || "desc",
        });
        allBookings = paged?.items || (Array.isArray(paged) ? paged : []);
      } catch (fetchErr) {
        console.warn("Could not fetch full paged bookings for export, falling back to loaded rows:", fetchErr);
      }

      if (allBookings.length === 0 && list.rows && list.rows.length > 0) {
        allBookings = list.rows;
      }

      if (allBookings.length === 0) {
        toast.info("No bookings found to export.");
        return;
      }

      const csvContent = buildBookingsCsv(allBookings);
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const dateTag = new Date().toISOString().slice(0, 10);
      saveBlob(blob, `bookings_${dateTag}.csv`);
      toast.success(`Exported ${allBookings.length} booking(s) to CSV.`);
    } catch (error) {
      toast.error(getAdminErrorMessage(error));
    } finally {
      setExporting(false);
    }
  }

  const columns = [
    {
      key: "paymentRef",
      header: "User Booking Ref",
      primary: true,
      sortable: true,
      render: (b) => {
        const raw = b.paymentRef && !b.paymentRef.startsWith("Manual") ? b.paymentRef.trim() : "";
        let cleanUtr = raw ? raw.replace(/^UTR:\s*/i, "") : "";
        if (!cleanUtr && b.notes) {
          const m = b.notes.match(/UTR:\s*([A-Za-z0-9_-]+)/i);
          if (m) cleanUtr = m[1];
        }
        if (!cleanUtr) return <span className="text-muted text-xs italic">—</span>;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="font-mono font-bold text-primary-900 bg-primary-50 px-2 py-0.5 rounded border border-primary-200/60 inline-block w-fit text-xs">
              UTR: {cleanUtr}
            </span>
            {b.paymentStatus === "pending" ? (
              <span className="text-[10px] font-black uppercase text-amber-700 tracking-wider">
                Needs Approval
              </span>
            ) : null}
          </div>
        );
      },
    },
    { key: "guestName", header: "Guest", render: (b) => b.guestName },
    { key: "guestPhone", header: "Phone", hideOnMobile: true, render: (b) => <span className="font-mono font-medium text-ink whitespace-nowrap">{b.guestPhone || "—"}</span> },
    {
      key: "source",
      header: "Booking Via",
      render: (b) => {
        const isWalkIn = b.source === "walk-in" || b.source === "walkin";
        return isWalkIn ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700 border border-purple-200/80">
            Walk-in
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200/80">
            Online
          </span>
        );
      },
    },
    {
      key: "roomName",
      header: "Room",
      render: (b) => <div className="font-medium text-ink">{b.roomName}</div>,
    },
    {
      key: "roomNumber",
      header: "Room No.",
      render: (b) =>
        b.roomNumber ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-[#102B50] px-2.5 py-1 text-xs font-bold text-[#E4C987] font-mono shadow-xs whitespace-nowrap">
            {b.roomNumber}
          </span>
        ) : (
          <span className="text-xs text-muted italic">Unassigned</span>
        ),
    },
    { key: "checkIn", header: "Check-in", sortable: true, render: (b) => formatDate(b.checkIn, "en") },
    { key: "checkOut", header: "Check-out", render: (b) => formatDate(b.checkOut, "en") },
    { key: "totalAmount", header: "Total", render: (b) => formatINR(b.totalAmount) || "—" },
    {
      key: "paymentStatus",
      header: "Payment",
      render: (b) => {
        const isWalkIn = b.source === "walk-in" || b.source === "walkin";
        const status = b.paymentStatus;
        const totalAmount = Number(b.totalAmount || 0);
        const paidAmount = Number(
          b.amountPaid != null
            ? b.amountPaid
            : totalAmount - Number(b.balanceAmount ?? totalAmount)
        );
        const balanceAmount = Number(
          b.balanceAmount != null ? b.balanceAmount : Math.max(0, totalAmount - paidAmount)
        );

        // Advance paid: if partial status OR any advance has been paid while balance remains
        const isAdvance =
          !isWalkIn &&
          (status === "partial" ||
            (paidAmount > 0 && (totalAmount > paidAmount || balanceAmount > 0)));

        if (isAdvance) {
          return (
            <div className="flex flex-col items-start gap-0.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">
                Advance paid
              </span>
              <span className="text-[11px] font-bold text-sky-800 ml-1 whitespace-nowrap">
                {formatINR(paidAmount)} paid
              </span>
            </div>
          );
        }

        if (
          status === "paid" ||
          (totalAmount > 0 && paidAmount >= totalAmount && balanceAmount <= 0)
        ) {
          return (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
              Fully paid
            </span>
          );
        }

        if (status === "pending") {
          return (
            <div className="flex flex-col items-start gap-0.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 border border-amber-300">
                Pending verification
              </span>
              <span className="text-[11px] font-medium text-amber-700 ml-1 whitespace-nowrap">
                Advance via UPI
              </span>
            </div>
          );
        }

        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">
            Unpaid
          </span>
        );
      },
    },
    { key: "status", header: "Booking Status", render: (b) => <MetaBadge value={b.status} meta={BOOKING_STATUS_META} /> },
    { key: "createdAt", header: "Created (IST)", sortable: true, hideOnMobile: true, render: (b) => formatDateTimeIST(b.createdAt, "en") },
    {
      key: "actions",
      header: "Actions",
      className: "text-right whitespace-nowrap",
      render: (b) => {
        const st = String(b.status || "").toLowerCase().trim();
        const canDelete = st === "cancelled" || st === "checked_out" || st === "checkout";

        return (
          <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
            {/* Edit action */}
            <div className="relative group inline-flex">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") sessionStorage.setItem("admin_booking_id", String(b.id));
                  router.push("/admin/bookings/edit");
                }}
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                title="Edit booking"
                aria-label={`Edit booking ${b.reference}`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-[#102B50] px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30">
                Edit
                <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#102B50]" />
              </span>
            </div>

            {/* Delete action - Only enabled for cancelled and checked_out */}
            <div className="relative group inline-flex">
              <button
                type="button"
                disabled={!canDelete}
                onClick={() => {
                  if (!canDelete) {
                    toast.info("Delete is only enabled for Cancelled or Checked-out bookings.");
                    return;
                  }
                  setDeleting(b);
                }}
                className={
                  canDelete
                    ? "inline-flex items-center justify-center h-8 w-8 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    : "inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-300 dark:text-slate-600 opacity-30 cursor-not-allowed"
                }
                title={
                  canDelete
                    ? "Delete booking"
                    : "Delete only enabled for Cancelled or Checked-out bookings"
                }
                aria-label={
                  canDelete
                    ? `Delete booking ${b.reference}`
                    : `Cannot delete booking ${b.reference} (only allowed for Cancelled or Checked-out)`
                }
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30 ${
                  canDelete ? "bg-rose-700" : "bg-[#102B50]"
                }`}
              >
                {canDelete ? "Delete" : "Cancel / Checkout to delete"}
                <span
                  className={`absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent ${
                    canDelete ? "border-t-rose-700" : "border-t-[#102B50]"
                  }`}
                />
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
        title="Bookings"
        description="All online and walk-in bookings. Dates and times are in India time (IST)."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} loading={exporting}>
              <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
            </Button>
            <Button onClick={() => setWalkIn(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Walk-in booking
            </Button>
          </>
        }
      />

      <FilterBar
        q={list.q}
        onQChange={list.setQ}
        onReset={list.resetFilters}
        hasActiveFilters={Boolean(list.filters.status || list.filters.paymentStatus || list.filters.from || list.filters.to)}
        placeholder="Reference, guest name or phone…"
      >
        <FilterSelect
          id="booking-status"
          label="Booking Status"
          value={list.filters.status || ""}
          onChange={(v) => list.setFilter("status", v)}
          options={[{ value: "", label: "All" }, ...Object.entries(BOOKING_STATUS_META).map(([value, m]) => ({ value, label: m.label }))]}
        />
        <FilterSelect
          id="booking-payment"
          label="Payment"
          value={list.filters.paymentStatus || ""}
          onChange={(v) => list.setFilter("paymentStatus", v)}
          options={[
            { value: "", label: "All" },
            { value: "unpaid", label: "Unpaid" },
            { value: "pending", label: "Pending verification" },
            { value: "partial", label: "Advance paid" },
            { value: "paid", label: "Fully paid" },
          ]}
        />
        <FilterDate
          id="booking-from"
          label="Check-in from"
          value={list.filters.from}
          max={list.filters.to}
          onChange={(v) => list.setFilter("from", v)}
        />
        <FilterDate
          id="booking-to"
          label="Check-in to"
          value={list.filters.to}
          min={list.filters.from}
          onChange={(v) => list.setFilter("to", v)}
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
        onRowClick={(b) => {
          if (typeof window !== "undefined") sessionStorage.setItem("admin_booking_id", String(b.id));
          router.push("/admin/bookings/edit");
        }}
        emptyTitle="No bookings found"
        emptyBody="Try different filters, or create a walk-in booking."
        caption="Bookings"
      />

      <WalkInDialog
        open={walkIn}
        onClose={() => setWalkIn(false)}
        onCreated={(booking) => {
          setWalkIn(false);
          toast.success("Walk-in booking created.");
          if (typeof window !== "undefined") sessionStorage.setItem("admin_booking_id", String(booking.id));
          router.push("/admin/bookings/edit");
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={deleting ? `Delete Booking ${deleting.reference}?` : "Delete booking?"}
        message={`Are you sure you want to permanently delete this booking for ${deleting?.guestName || "this guest"}? This action cannot be undone.`}
        confirmLabel="Delete Booking"
        danger
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await adminDeleteBooking(deleting.id);
            toast.success(`Booking ${deleting.reference} deleted successfully.`);
            list.reload();
          } catch (err) {
            toast.error(getAdminErrorMessage(err));
          } finally {
            setDeleting(null);
          }
        }}
      />
    </>
  );
}
