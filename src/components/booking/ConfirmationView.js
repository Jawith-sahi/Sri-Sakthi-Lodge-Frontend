"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, Clock, MapPin, Phone, Printer, Star, XCircle } from "lucide-react";
import { BookingDetails } from "@/components/booking/BookingDetails";
import { PaymentPanel } from "@/components/booking/PaymentPanel";
import { Button, LinkButton } from "@/components/ui/Button";
import { FindBookingButton } from "@/components/ui/LuxuryButtons";
import { ErrorState } from "@/components/ui/States";
import { LuxuryLoader } from "@/components/ui/Spinner";
import { getPublicPhones, getWhatsAppUrl, lodge, getAddressLine } from "@/config/lodge";
import { getPublicBooking } from "@/lib/api/bookings.api";
import { formatDate, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { pick } from "@/lib/utils/localize";

function Banner({ tone, icon: Icon, title, body }) {
  const tones = {
    success: "border-success-600/30 bg-success-50/80 text-success-700 shadow-sm",
    warning: "border-warning-600/30 bg-warning-50/80 text-warning-700 shadow-sm",
    error: "border-danger-600/30 bg-danger-50/80 text-danger-700 shadow-sm",
  };
  return (
    <div role="status" className={`flex gap-4 rounded-2xl border p-6 ${tones[tone]} print:hidden`}>
      <Icon className="mt-0.5 h-8 w-8 shrink-0" aria-hidden="true" />
      <div>
        <h2 className="font-serif text-2xl font-bold">{title}</h2>
        {body ? <p className="mt-1.5 text-sm font-light leading-relaxed">{body}</p> : null}
      </div>
    </div>
  );
}

/** Premium industrial-standard print receipt: single-page luxury hotel voucher/invoice */
function PrintReceipt({ booking, locale }) {
  const tc = useTranslations("common");
  const t = useTranslations("booking");

  const phones = getPublicPhones();
  const address = getAddressLine();
  const money = (v) => formatINR(v, locale);

  const roomName = pick(booking.roomName, locale) || booking.roomName || "Room";
  const guestName = booking.guestName || booking.guest?.name || "Valued Guest";
  const guestPhone = booking.guestPhone || booking.guest?.phone || "";
  const guestEmail = booking.guestEmail || booking.guest?.email || "";
  const isConfirmed = booking.status === "confirmed" || booking.status === "checked_in" || booking.status === "checked_out";

  return (
    <div
      className="hidden print:block text-[#102B50]"
      style={{
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
        color: "#102B50",
        background: "#ffffff",
        margin: 0,
        padding: 0,
        pageBreakInside: "avoid",
        breakInside: "avoid",
      }}
    >
      <div
        style={{
          maxWidth: "680px",
          margin: "0 auto",
          padding: "24px 28px",
          border: "2px solid #C6A052",
          borderRadius: "8px",
          background: "#ffffff",
          boxSizing: "border-box",
        }}
      >
        {/* Top Header Banner */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #C6A052", paddingBottom: "14px", marginBottom: "14px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "20px" }}>🏨</span>
              <span style={{ fontSize: "20px", fontWeight: "800", color: "#102B50", letterSpacing: "0.5px", textTransform: "uppercase" }}>
                {lodge.name}
              </span>
            </div>
            <div style={{ fontSize: "10px", color: "#556", marginTop: "3px", lineHeight: "1.4" }}>
              {address}
            </div>
            <div style={{ fontSize: "10px", color: "#556", marginTop: "2px" }}>
              📞 {phones.map((p) => p.display).join(" · ")} · ✉️ {lodge.email || "contactsslodge@gmail.com"}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ display: "inline-block", background: "#102B50", color: "#F3DE9E", padding: "4px 10px", borderRadius: "4px", fontSize: "10px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase" }}>
              Tax Invoice / Voucher
            </div>
            <div style={{ fontSize: "15px", fontWeight: "800", color: "#C6A052", fontFamily: "monospace", marginTop: "4px" }}>
              {booking.reference}
            </div>
            <div style={{ fontSize: "9px", color: "#778", marginTop: "2px" }}>
              Issued: {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </div>
          </div>
        </div>

        {/* Guest & Status Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "12px", marginBottom: "14px" }}>
          {/* Guest Information */}
          <div style={{ background: "#F6F9FD", border: "1px solid #D0DEEC", borderRadius: "6px", padding: "10px 14px" }}>
            <div style={{ fontSize: "9px", fontWeight: "700", letterSpacing: "1px", color: "#C6A052", textTransform: "uppercase" }}>
              Guest Details
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "#102B50", marginTop: "2px" }}>
              {guestName}
            </div>
            <div style={{ fontSize: "10px", color: "#445", marginTop: "2px" }}>
              {guestPhone ? `📱 ${guestPhone}` : ""}{guestEmail ? ` · ✉️ ${guestEmail}` : ""}
            </div>
          </div>

          {/* Booking & Payment Status Badges */}
          <div style={{ background: "#F6F9FD", border: "1px solid #D0DEEC", borderRadius: "6px", padding: "10px 14px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "4px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "10px", color: "#667", fontWeight: "600" }}>Reservation:</span>
              <span style={{
                fontSize: "10px",
                fontWeight: "700",
                padding: "2px 8px",
                borderRadius: "12px",
                background: isConfirmed ? "#DEF7EC" : "#FEF08A",
                color: isConfirmed ? "#03543F" : "#713F12",
                border: isConfirmed ? "1px solid #31C48D" : "1px solid #EAB308",
              }}>
                {isConfirmed ? "CONFIRMED" : (booking.status || "PENDING").toUpperCase()}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "10px", color: "#667", fontWeight: "600" }}>Payment:</span>
              <span style={{
                fontSize: "10px",
                fontWeight: "700",
                padding: "2px 8px",
                borderRadius: "12px",
                background: booking.paymentStatus === "paid" ? "#DEF7EC" : booking.paymentStatus === "partial" ? "#E1EFFE" : "#FEF08A",
                color: booking.paymentStatus === "paid" ? "#03543F" : booking.paymentStatus === "partial" ? "#1E429F" : "#713F12",
                border: booking.paymentStatus === "paid" ? "1px solid #31C48D" : booking.paymentStatus === "partial" ? "1px solid #76A9FA" : "1px solid #EAB308",
              }}>
                {(booking.paymentStatus || "UNPAID").toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Stay Timing Console */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", background: "#102B50", color: "#ffffff", borderRadius: "6px", padding: "10px 14px", marginBottom: "14px" }}>
          <div>
            <div style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "1px", color: "#C6A052", fontWeight: "700" }}>
              Check-In
            </div>
            <div style={{ fontSize: "13px", fontWeight: "700", marginTop: "2px" }}>
              {formatDate(booking.checkIn, locale)}
            </div>
            <div style={{ fontSize: "9px", color: "#E4C987" }}>
              From 12:00 PM
            </div>
          </div>
          <div>
            <div style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "1px", color: "#C6A052", fontWeight: "700" }}>
              Check-Out
            </div>
            <div style={{ fontSize: "13px", fontWeight: "700", marginTop: "2px" }}>
              {formatDate(booking.checkOut, locale)}
            </div>
            <div style={{ fontSize: "9px", color: "#E4C987" }}>
              Until 11:00 AM
            </div>
          </div>
          <div>
            <div style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "1px", color: "#C6A052", fontWeight: "700" }}>
              Stay Summary
            </div>
            <div style={{ fontSize: "13px", fontWeight: "700", marginTop: "2px" }}>
              {tc("nights", { count: booking.nights })}
            </div>
            <div style={{ fontSize: "9px", color: "#E4C987" }}>
              {tc("roomsCount", { count: booking.rooms })} · {booking.adults} Adults{booking.children ? ` · ${booking.children} Child` : ""}
            </div>
          </div>
        </div>

        {/* Accommodation & Pricing Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px", marginBottom: "14px" }}>
          <thead>
            <tr style={{ background: "#F1F5F9", borderBottom: "1.5px solid #CBD5E1" }}>
              <th style={{ padding: "6px 10px", textAlign: "left", color: "#102B50", fontWeight: "700" }}>Description</th>
              <th style={{ padding: "6px 10px", textAlign: "center", color: "#102B50", fontWeight: "700" }}>Quantity</th>
              <th style={{ padding: "6px 10px", textAlign: "right", color: "#102B50", fontWeight: "700" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #E2E8F0" }}>
              <td style={{ padding: "7px 10px" }}>
                <div style={{ fontWeight: "700", color: "#102B50" }}>{roomName}</div>
                {booking.roomNumber ? (
                  <div style={{ fontSize: "10px", fontWeight: "700", color: "#C6A052", marginTop: "2px" }}>
                    Room No(s): {booking.roomNumber}
                  </div>
                ) : null}
                <div style={{ fontSize: "9px", color: "#667" }}>Lodging accommodation for {booking.nights} night(s)</div>
              </td>
              <td style={{ padding: "7px 10px", textAlign: "center" }}>{booking.rooms} Room(s)</td>
              <td style={{ padding: "7px 10px", textAlign: "right", fontWeight: "600" }}>{money(booking.totalAmount)}</td>
            </tr>
            {/* Taxes line if tax included */}
            <tr style={{ borderBottom: "1px solid #E2E8F0", background: "#F8FAFC" }}>
              <td style={{ padding: "5px 10px", color: "#556" }}>Applicable Taxes & GST (Included)</td>
              <td style={{ padding: "5px 10px", textAlign: "center", color: "#556" }}>—</td>
              <td style={{ padding: "5px 10px", textAlign: "right", color: "#556" }}>Included</td>
            </tr>
          </tbody>
        </table>

        {/* Financial Accounting Box */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "14px" }}>
          <div style={{ width: "260px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: "6px", padding: "10px 14px", fontSize: "11px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ color: "#556" }}>Total Booking Value:</span>
              <span style={{ fontWeight: "700", color: "#102B50" }}>{money(booking.totalAmount)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", color: "#065F46" }}>
              <span>Advance Paid (Online/UPI):</span>
              <span style={{ fontWeight: "700" }}>{money(booking.amountPaid || 0)}</span>
            </div>
            <div style={{ borderTop: "1.5px solid #C6A052", paddingTop: "5px", display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "800", color: "#102B50" }}>
              <span>Balance at Check-in:</span>
              <span style={{ color: Number(booking.balanceAmount) > 0 ? "#B45309" : "#065F46" }}>
                {money(booking.balanceAmount ?? Math.max(0, (booking.totalAmount || 0) - (booking.amountPaid || 0)))}
              </span>
            </div>
          </div>
        </div>

        {/* Terms & Lodge Policies */}
        <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: "6px", padding: "8px 12px", fontSize: "9px", color: "#92400E", marginBottom: "14px", lineHeight: "1.4" }}>
          <div style={{ fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "2px" }}>
            Lodge Policies & Check-in Guidelines
          </div>
          <ul style={{ margin: 0, paddingLeft: "14px" }}>
            <li>Please carry this printed confirmation voucher and a valid Government photo ID (Aadhaar / Passport / Voter ID) for all adult guests.</li>
            <li>Standard check-in time is from 12:00 PM and check-out is before 11:00 AM. Early check-in is subject to availability.</li>
            <li>Balance payment is payable upon check-in via Cash or UPI (GPay/PhonePe).</li>
          </ul>
        </div>

        {/* Footer & Signatures */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid #E2E8F0", paddingTop: "12px" }}>
          <div style={{ fontSize: "8px", color: "#889" }}>
            <div>Sri Sakthi Lodge · Kanyakumari · Computer Generated Receipt</div>
            <div>For 24/7 front desk assistance, call {phones[0]?.display || "+91 94431 56860"}</div>
          </div>
          <div style={{ textAlign: "center", width: "160px" }}>
            <div style={{ borderBottom: "1px dashed #94A3B8", height: "24px", marginBottom: "4px" }} />
            <div style={{ fontSize: "8px", color: "#64748B", fontWeight: "600", textTransform: "uppercase" }}>
              Authorized Signatory
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Shows the booking exactly as the backend reports it.
 * "Confirmed" appears ONLY when the backend status is confirmed; an unpaid / unverified booking is never shown as confirmed.
 */
export function ConfirmationView({ reference, token }) {
  const t = useTranslations("booking.confirmation");
  const tAll = useTranslations();
  const locale = useLocale();
  const [booking, setBooking] = useState(null);

  // Dynamic state that handles reference from props, URL parameters, or sessionStorage fallback
  const [activeRef, setActiveRef] = useState(reference || "");
  const [activeToken, setActiveToken] = useState(token || "");
  const [state, setState] = useState("loading"); // loading | ready | error | missing

  // Resolve reference & token from URL searchParams or sessionStorage if prop was empty
  useEffect(() => {
    let currentRef = reference;
    let currentToken = token;

    if (typeof window !== "undefined") {
      if (!currentRef) {
        const urlParams = new URLSearchParams(window.location.search);
        currentRef = urlParams.get("ref") || sessionStorage.getItem("last_booking_reference") || "";
        currentToken = currentToken || urlParams.get("token") || (currentRef ? sessionStorage.getItem(`booking_token_${currentRef}`) : "") || "";
      }

      if (currentRef && currentToken) {
        sessionStorage.setItem(`booking_token_${currentRef}`, currentToken);
        const cleanUrl = window.location.pathname + `?ref=${encodeURIComponent(currentRef)}`;
        window.history.replaceState({}, "", cleanUrl);
      }
    }

    if (currentRef) {
      setActiveRef(currentRef);
      setActiveToken(currentToken);
    } else {
      setState("missing");
    }
  }, [reference, token]);

  const load = useCallback(
    async (signal) => {
      const refToFetch =
        activeRef ||
        reference ||
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("ref") || sessionStorage.getItem("last_booking_reference")
          : "") ||
        "";

      if (!refToFetch) {
        setState("missing");
        return;
      }

      setState("loading");
      const tokenToUse =
        activeToken ||
        token ||
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("token") || sessionStorage.getItem(`booking_token_${refToFetch}`)
          : "") ||
        "";

      try {
        const data = await getPublicBooking(refToFetch, tokenToUse, { signal });
        if (data) {
          setBooking(data);
          setState("ready");
          if (typeof window !== "undefined") {
            sessionStorage.setItem("last_booking_reference", refToFetch);
          }
        } else {
          setState("error");
        }
      } catch (error) {
        if (!error?.isAborted) setState("error");
      }
    },
    [activeRef, reference, activeToken, token]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (state === "missing") {
    return (
      <ErrorState
        title={t("heading")}
        body={t("missing")}
        action={<LinkButton href="/booking/lookup">{t("findBooking")}</LinkButton>}
      />
    );
  }
  if (state === "loading") {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-card" role="status" aria-label={tAll("common.loading")}>
        <LuxuryLoader />
      </div>
    );
  }
  if (state === "error" || !booking) {
    return (
      <ErrorState
        title={t("heading")}
        body={t("loadError")}
        action={
          <>
            <Button variant="outline" onClick={() => load()}>
              {tAll("common.retry")}
            </Button>
            <LinkButton href="/booking/lookup">{t("findBooking")}</LinkButton>
          </>
        }
      />
    );
  }

  const phones = getPublicPhones();
  const whatsappUrl = getWhatsAppUrl();
  const awaitingPayment = booking.status === "pending" && booking.canPay;

  let banner;
  if (booking.status === "cancelled") banner = <Banner tone="error" icon={XCircle} title={t("cancelledTitle")} body="" />;
  else if (booking.status === "confirmed" || booking.status === "checked_in" || booking.status === "checked_out")
    banner = <Banner tone="success" icon={CheckCircle2} title={t("confirmedTitle")} body={t("confirmedBody")} />;
  else if (awaitingPayment) banner = <Banner tone="warning" icon={Clock} title={t("awaitingPaymentTitle")} body={t("awaitingPaymentBody")} />;
  else banner = <Banner tone="warning" icon={Clock} title={t("pendingTitle")} body={t("pendingBody")} />;

  return (
    <>
      {/* ── Screen UI (hidden on print) ── */}
      <div className="space-y-6 print:hidden">
        {banner}

        {/* Print & save button placed directly below the right side of booking confirmation banner */}
        <div className="flex justify-end -mt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="border-[#C6A052]/40 bg-white hover:border-[#C6A052] hover:bg-[#C6A052]/10 text-[#102B50] dark:bg-[#101C30] dark:text-[#E4C987] font-semibold shadow-xs"
          >
            <Printer className="h-4 w-4 text-[#C6A052]" aria-hidden="true" /> {tAll("common.print")}
          </Button>
        </div>

        <BookingDetails booking={booking} />

        {awaitingPayment ? (
          <PaymentPanel
            reference={booking.reference}
            token={token}
            advanceAmount={
              Number(booking.advanceAmount) > 0
                ? Number(booking.advanceAmount)
                : Number(booking.totalAmount || 0)
            }
            onVerified={() => load()}
          />
        ) : null}

        <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 text-sm text-ink">
          <h3 className="mb-2 font-semibold text-primary-900">{t("nextTitle")}</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>{t("next1")}</li>
            <li>{t("next2", { time: lodge.checkIn.label })}</li>
            <li>{t("next3")}</li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          <LinkButton href={`/reviews?ref=${encodeURIComponent(booking.reference || "")}`} variant="outline">
            <Star className="h-4 w-4 text-[#C6A052] fill-[#C6A052]/20" aria-hidden="true" /> {locale === "ta" ? "கருத்து தெரிவிக்க" : "Give Feedback"}
          </LinkButton>
          {phones[0] ? (
            <LinkButton external href={`tel:${phones[0].tel}`} variant="outline">
              <Phone className="h-4 w-4" aria-hidden="true" /> {phones[0].display}
            </LinkButton>
          ) : null}
          {whatsappUrl ? (
            <LinkButton external href={whatsappUrl} variant="outline">
              {tAll("nav.whatsapp")}
            </LinkButton>
          ) : null}
          <FindBookingButton href="/booking/lookup" size="sm">
            {t("findBooking")}
          </FindBookingButton>
        </div>
      </div>

      {/* ── Print-only premium receipt (100% single page, luxury layout) ── */}
      <PrintReceipt booking={booking} locale={locale} />
    </>
  );
}
