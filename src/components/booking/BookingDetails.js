"use client";

import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

const STATUS_TONE = { pending: "amber", confirmed: "green", checked_in: "green", checked_out: "gray", cancelled: "red" };
const PAYMENT_TONE = { unpaid: "amber", partial: "blue", paid: "green", failed: "red", refund_pending: "amber", refunded: "gray" };

/** Read-only booking facts exactly as the backend reports them (nothing is computed or assumed here). */
export function BookingDetails({ booking }) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const money = (v) => formatINR(v, locale);
  const rows = [
    [t("confirmation.reference"), <span key="r" className="font-mono font-bold text-[#C6A052] tracking-wider">{booking.reference}</span>],
    [
      t("confirmation.status"),
      <StatusBadge key="s" tone={STATUS_TONE[booking.status] || "gray"}>
        {t.has(`status.${booking.status}`) ? t(`status.${booking.status}`) : booking.status}
      </StatusBadge>,
    ],
    [
      t("confirmation.paymentStatus"),
      <StatusBadge key="p" tone={PAYMENT_TONE[booking.paymentStatus] || "gray"}>
        {t.has(`paymentStatus.${booking.paymentStatus}`) ? t(`paymentStatus.${booking.paymentStatus}`) : booking.paymentStatus}
      </StatusBadge>,
    ],
    [t("confirmation.guestName"), booking.guestName || booking.guest?.name || "Guest"],
    [t("confirmation.room"), pick(booking.roomName, locale) || booking.roomName || pick(booking.room?.name, locale) || "Room"],
    ...(booking.roomNumber ? [[
      tc("roomNumbers") || "Room No(s)",
      <span key="rn" className="inline-flex items-center gap-1.5 rounded-md bg-[#102B50] px-2.5 py-0.5 text-xs font-bold text-[#E4C987] font-mono shadow-xs">
        {booking.roomNumber}
      </span>
    ]] : []),
    [
      t("confirmation.dates"),
      `${formatDate(booking.checkIn, locale)} → ${formatDate(booking.checkOut, locale)} (${tc("nights", { count: booking.nights })})`,
    ],
    [
      t("confirmation.guests"),
      `${tc("adults")}: ${booking.adults}${booking.children ? ` · ${tc("children")}: ${booking.children}` : ""} · ${tc("roomsCount", { count: booking.rooms })}`,
    ],
    [t("confirmation.total"), money(booking.totalAmount)],
    // "Amount paid" is shown only when the backend says money was actually received
    ...(Number(booking.amountPaid) > 0 ? [[t("confirmation.amountPaid"), money(booking.amountPaid)]] : []),
    ...(Number(booking.balanceAmount) > 0 ? [[t("confirmation.balance"), money(booking.balanceAmount)]] : []),
  ].filter(([, value]) => value !== null && value !== undefined && value !== "");

  return (
    <dl className="divide-y divide-[#C6A052]/10 rounded-2xl border border-[#C6A052]/15 bg-white dark:bg-[#101C30] shadow-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 px-4 py-3 sm:px-6 sm:py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-xs sm:text-sm font-medium text-muted">{label}</dt>
          <dd className="text-sm sm:text-base text-ink font-medium break-words min-w-0">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
