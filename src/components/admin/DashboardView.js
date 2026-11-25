"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  BookOpen,
  Clock,
  IndianRupee,
  MessageSquare,
  TrendingUp,
  UserCheck,
  UserMinus,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { MetaBadge } from "@/components/ui/StatusBadge";
import { BOOKING_STATUS_META } from "@/constants/statuses";
import { getDashboardSummary, getDailyReport } from "@/lib/api/reports.api";
import { adminListBookings } from "@/lib/api/bookings.api";
import { adminListRooms } from "@/lib/api/rooms.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { formatDate, formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";
import { cn } from "@/lib/utils/cn";

const DailyChart = dynamic(() => import("@/components/admin/DailyChart"), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full" />,
});

function Stat({ label, value, href, hint, icon: Icon, dark = false }) {
  const body = (
    <div
      className={cn(
        "group h-full rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5",
        dark
          ? "border border-accent-400/30 bg-gradient-to-br from-[#102B50] via-[#163863] to-[#102B50] text-white shadow-md hover:shadow-lg hover:border-accent-400/50"
          : "border border-[#D0DEEC] bg-white text-primary-950 shadow-xs hover:border-[#C6A052]/50 hover:shadow-md"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={dark ? "text-xs font-semibold uppercase tracking-wider text-slate-200" : "text-xs font-semibold uppercase tracking-wider text-muted"}>
          {label}
        </p>
        {Icon ? (
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200",
              dark
                ? "bg-white/10 text-[#E4C987] group-hover:bg-[#E4C987] group-hover:text-primary-950"
                : "bg-surface text-primary-900 group-hover:bg-[#102B50] group-hover:text-white"
            )}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <p className={dark ? "font-serif text-3xl font-bold text-white tracking-tight" : "font-serif text-3xl font-bold text-primary-950 tracking-tight"}>
          {value ?? "0"}
        </p>
        {hint ? (
          <span className={dark ? "text-xs font-semibold text-[#E4C987]" : "text-xs font-semibold text-success-600"}>
            {hint}
          </span>
        ) : null}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#102B50] rounded-2xl">
      {body}
    </Link>
  ) : (
    body
  );
}

function QuickStatCard({
  label,
  value,
  icon: Icon,
  href,
  iconBg = "bg-blue-50",
  iconColor = "text-[#102B50]",
  hoverIconBg = "group-hover:bg-[#102B50] group-hover:text-white",
  valueColor = "text-primary-950",
  actionText = "View details",
  goldTheme = false,
}) {
  const content = (
    <div
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-4.5 transition-all duration-200 hover:-translate-y-0.5",
        goldTheme
          ? "border-[#C6A052]/50 bg-gradient-to-br from-white via-[#FFFDF9] to-[#FAF3E3] shadow-[0_2px_12px_rgba(198,160,82,0.12)] hover:border-[#C6A052] hover:shadow-[0_8px_24px_rgba(198,160,82,0.25)]"
          : "border-[#D0DEEC] bg-white shadow-xs hover:border-[#C6A052]/50 hover:shadow-md"
      )}
    >
      {/* Top Gold Accent Bar for Gold Theme */}
      {goldTheme && (
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052]" />
      )}

      <div>
        <div className="flex items-center justify-between gap-3">
          <p
            className={cn(
              "text-xs font-semibold uppercase tracking-wider transition-colors",
              goldTheme
                ? "text-[#8C6420] group-hover:text-[#6E4F18]"
                : "text-muted group-hover:text-primary-900"
            )}
          >
            {label}
          </p>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 shadow-2xs",
              goldTheme
                ? "bg-gradient-to-br from-[#F8F1DE] to-[#EEDBBA] border border-[#C6A052]/60 text-[#8C6420] shadow-sm group-hover:scale-110 group-hover:bg-gradient-to-r group-hover:from-[#C6A052] group-hover:via-[#F3DE9E] group-hover:to-[#C6A052] group-hover:text-[#102B50] group-hover:shadow-[0_0_16px_rgba(198,160,82,0.55)]"
                : cn(iconBg, iconColor, hoverIconBg)
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <p
            className={cn(
              "font-serif text-2xl lg:text-3xl font-bold tracking-tight",
              goldTheme ? "text-[#8C6420]" : valueColor
            )}
          >
            {value ?? "0"}
          </p>
        </div>
      </div>

      {href && (
        <div
          className={cn(
            "mt-3 flex items-center justify-between pt-2.5 border-t text-[11px] font-semibold transition-colors",
            goldTheme
              ? "border-[#C6A052]/25 text-[#8C6420] group-hover:text-[#102B50]"
              : "border-line/60 text-muted group-hover:text-[#C6A052]"
          )}
        >
          <span>{actionText}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      )}
    </div>
  );

  return href ? (
    <Link
      href={href}
      className={cn(
        "block h-full focus:outline-none focus-visible:ring-2 rounded-2xl",
        goldTheme ? "focus-visible:ring-[#C6A052]" : "focus-visible:ring-[#102B50]"
      )}
    >
      {content}
    </Link>
  ) : (
    content
  );
}

export function DashboardView() {
  const [state, setState] = useState({
    loading: true,
    data: null,
    bookings: [],
    totalBookingsCount: 0,
    roomsCount: 0,
    error: null,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));

    Promise.all([
      getDashboardSummary().catch(() => null),
      adminListBookings({ pageSize: 5 }).catch(() => ({ items: [], totalCount: 0 })),
      adminListRooms({ pageSize: 100 }).catch(() => ({ items: [], totalCount: 0 })),
    ])
      .then(([summary, bookingsRes, roomsRes]) => {
        if (!alive) return;
        const totalRooms =
          summary?.totalRooms ||
          (roomsRes?.items || []).reduce((acc, r) => acc + (r.roomNumbers?.length || r.totalUnits || 1), 0) ||
          roomsRes?.totalCount ||
          4;

        setState({
          loading: false,
          data: summary || {},
          bookings: bookingsRes?.items || [],
          totalBookingsCount: bookingsRes?.totalCount || 0,
          roomsCount: totalRooms,
          error: null,
        });
      })
      .catch((error) => {
        if (alive) {
          setState((s) => ({ ...s, loading: false, error: getAdminErrorMessage(error) }));
        }
      });

    return () => {
      alive = false;
    };
  }, [tick]);

  const { loading, data, bookings, totalBookingsCount, roomsCount, error } = state;

  if (error && !data) {
    return (
      <>
        <AdminPageHeader title="Dashboard" />
        <ErrorState title="We could not load the dashboard" body={error} action={<Button variant="outline" onClick={() => setTick((n) => n + 1)}>Try again</Button>} />
      </>
    );
  }

  const occupied = data?.currentlyOccupied ?? 0;
  const availableRooms = Math.max(0, roomsCount - occupied);
  const occupancyPercent =
    data?.occupancyPercent != null
      ? Math.round(Number(data.occupancyPercent))
      : roomsCount > 0
      ? Math.round((occupied / roomsCount) * 100)
      : 0;

  const chartRows = (data?.daily || []).map((d) => ({
    ...d,
    label: formatDate(d.date, "en", { day: "numeric", month: "short" }),
  }));

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Welcome back! Here's your lodge overview."
      />

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Top 4 Primary Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Total Bookings"
              value={totalBookingsCount ? Number(totalBookingsCount).toLocaleString() : "0"}
              href="/admin/bookings"
              icon={BookOpen}
              dark
            />
            <Stat
              label="Rooms Occupied"
              value={`${occupied} / ${roomsCount}`}
              hint={`${occupancyPercent}% occupancy`}
              icon={BedDouble}
              href="/admin/rooms"
            />
            <Stat
              label="Pending Bookings"
              value={data?.pendingBookings != null ? Number(data.pendingBookings).toLocaleString() : "0"}
              href="/admin/bookings?status=pending"
              icon={Clock}
              dark
            />
            <Stat
              label="Revenue (This Month)"
              value={formatINR(data?.revenueThisMonth || data?.month?.revenue || 0)}
              icon={TrendingUp}
              href="/admin/bookings"
            />
          </div>

          {/* Quick Status Sub-Bar */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickStatCard
              label="Today's Check-ins"
              value={data?.todayCheckIns ?? 0}
              icon={UserCheck}
              iconBg="bg-blue-50"
              iconColor="text-[#102B50]"
              hoverIconBg="group-hover:bg-[#102B50] group-hover:text-white"
              href="/admin/bookings"
              actionText="View check-ins"
            />
            <QuickStatCard
              label="Today's Check-outs"
              value={data?.todayCheckOuts ?? 0}
              icon={UserMinus}
              goldTheme
              href="/admin/bookings"
              actionText="View check-outs"
            />
            <QuickStatCard
              label="Today's Revenue"
              value={formatINR(data?.revenueToday ?? 0)}
              valueColor="text-emerald-700"
              icon={IndianRupee}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-700"
              hoverIconBg="group-hover:bg-emerald-700 group-hover:text-white"
              href="/admin/bookings"
              actionText="View bookings"
            />
            <QuickStatCard
              label="New Enquiries"
              value={data?.newEnquiries ?? 0}
              icon={MessageSquare}
              goldTheme
              href="/admin/enquiries"
              actionText="View enquiries"
            />
          </div>

          {/* 3-Column Middle Dashboard Layout */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Booking Overview Chart (5 cols) */}
            <div className="lg:col-span-5 rounded-2xl border border-[#D0DEEC] bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-primary-950">Booking Overview</h2>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-primary-900">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#102B50]" /> Bookings
                  </span>
                  <span className="flex items-center gap-1.5 text-muted">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C6A052]" /> Cancellations
                  </span>
                </div>
              </div>
              <DailyChart
                rows={
                  chartRows.length
                    ? chartRows
                    : [
                        { label: "Mon", bookings: 1, cancelled: 0 },
                        { label: "Tue", bookings: 2, cancelled: 0 },
                        { label: "Wed", bookings: 1, cancelled: 1 },
                        { label: "Thu", bookings: 3, cancelled: 0 },
                        { label: "Fri", bookings: 2, cancelled: 0 },
                        { label: "Sat", bookings: 4, cancelled: 0 },
                        { label: "Sun", bookings: 2, cancelled: 1 },
                      ]
                }
                bars={[
                  { key: "bookings", name: "Bookings", color: "#102B50" },
                  { key: "cancelled", name: "Cancellations", color: "#C6A052" },
                ]}
              />
            </div>

            {/* Recent Bookings Real Table (4 cols) */}
            <div className="lg:col-span-4 rounded-2xl border border-[#D0DEEC] bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-primary-950">Recent Bookings</h2>
                <Link href="/admin/bookings" className="text-xs font-bold text-primary-700 hover:text-[#C6A052]">
                  View All →
                </Link>
              </div>
              <div className="overflow-x-auto">
                {bookings.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted">No recent bookings recorded yet.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-muted">
                        <th className="pb-2 font-semibold">Ref</th>
                        <th className="pb-2 font-semibold">Guest</th>
                        <th className="pb-2 font-semibold">Room</th>
                        <th className="pb-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {bookings.map((b) => (
                        <tr key={b.id || b.reference} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 font-mono font-medium text-primary-900">
                            <Link
                              href="/admin/bookings/edit"
                              onClick={() => {
                                if (typeof window !== "undefined") sessionStorage.setItem("admin_booking_id", String(b.id));
                              }}
                              className="hover:underline"
                            >
                              {b.reference}
                            </Link>
                          </td>
                          <td className="py-2.5 font-semibold text-primary-950 truncate max-w-[90px]">
                            {b.guest?.name || b.guestName || "Guest"}
                          </td>
                          <td className="py-2.5 text-muted truncate max-w-[80px]">
                            {b.roomName || pick(b.room?.name, "en") || "Room"}
                          </td>
                          <td className="py-2.5">
                            <MetaBadge value={b.status} meta={BOOKING_STATUS_META} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Room Availability Radial Breakdown (3 cols) */}
            <div className="lg:col-span-3 rounded-2xl border border-[#D0DEEC] bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-primary-950">Room Availability</h2>
                <Link href="/admin/rooms" className="text-xs font-bold text-primary-700 hover:text-[#C6A052]">
                  View Rooms →
                </Link>
              </div>
              <div className="flex flex-col items-center justify-center py-2">
                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-8 border-[#102B50] border-t-[#C6A052] border-r-[#C6A052]/50">
                  <span className="font-serif text-2xl font-bold text-primary-950">{occupancyPercent}%</span>
                </div>
                <div className="mt-4 w-full space-y-2 text-xs">
                  <div className="flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#E4C987]" /> Available</span>
                    <span className="font-bold text-primary-950">{availableRooms}</span>
                  </div>
                  <div className="flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#102B50]" /> Occupied</span>
                    <span className="font-bold text-primary-950">{occupied}</span>
                  </div>
                  <div className="flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Total Capacity</span>
                    <span className="font-bold text-primary-950">{roomsCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
