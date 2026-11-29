"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, Copy, Printer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button, LinkButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { LuxuryLoader } from "@/components/ui/Spinner";
import { MetaBadge } from "@/components/ui/StatusBadge";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { BOOKING_STATUS_META, BOOKING_TRANSITIONS, PAYMENT_STATUS_META } from "@/constants/statuses";
import { adminCancelBooking, adminGetBooking, adminUpdateBookingPaymentStatus, adminUpdateBookingStatus } from "@/lib/api/bookings.api";
import { adminVerifyUpiPayment } from "@/lib/api/payments.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { formatDate, formatDateTimeIST, formatINR } from "@/lib/utils/format";

function Row({ label, children }) {
  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-xs sm:text-sm text-muted font-medium">{label}</dt>
      <dd className="text-sm sm:text-base text-ink font-medium break-words min-w-0">{children || "—"}</dd>
    </div>
  );
}

const ACTION_LABEL = { confirmed: "Confirm", checked_in: "Check in", checked_out: "Check out", cancelled: "Cancel booking" };

function getValidBookingId(val) {
  if (!val) return null;
  const str = String(val).trim();
  if (str === "edit" || str === "detail" || str === "undefined" || str === "null" || str === "[id]") return null;
  if (/^\d+$/.test(str)) return str;
  return null;
}

export function BookingDetail({ id }) {
  const [state, setState] = useState({ loading: true, booking: null, error: null });
  const [pending, setPending] = useState(null); // status awaiting confirmation
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null); // confirmation dialog details

  const [targetId, setTargetId] = useState(() => {
    const validProp = getValidBookingId(id);
    if (validProp) return validProp;
    if (typeof window !== "undefined") {
      const stored = getValidBookingId(sessionStorage.getItem("admin_booking_id"));
      if (stored) return stored;
    }
    return null;
  });

  useEffect(() => {
    let effectiveId = getValidBookingId(id);
    if (typeof window !== "undefined") {
      let queryId = null;
      if (window.location.search) {
        const params = new URLSearchParams(window.location.search);
        queryId = getValidBookingId(params.get("id") || params.get("booking") || params.get("ref") || params.get("key"));
      }
      const stored = getValidBookingId(sessionStorage.getItem("admin_booking_id"));
      effectiveId = effectiveId || queryId || stored;
      if (effectiveId) {
        sessionStorage.setItem("admin_booking_id", String(effectiveId));
      }
      // Immediately rewrite URL to /admin/bookings/edit so the ID / query param is NEVER visible in browser URL
      if (window.location.pathname !== "/admin/bookings/edit" || window.location.search) {
        window.history.replaceState({}, "", "/admin/bookings/edit");
      }
    }
    if (effectiveId && effectiveId !== targetId) {
      setTargetId(effectiveId);
    }
  }, [id, targetId]);

  const load = useCallback(async () => {
    let currentId = targetId;
    if (!currentId && typeof window !== "undefined") {
      currentId = getValidBookingId(sessionStorage.getItem("admin_booking_id"));
    }
    if (!currentId) {
      setState({
        loading: false,
        booking: null,
        error: { code: "no_booking", message: "No booking selected. Please select a booking from the list." },
      });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      setState({ loading: false, booking: await adminGetBooking(currentId), error: null });
    } catch (error) {
      setState({ loading: false, booking: null, error });
    }
  }, [targetId]);

  useEffect(() => {
    load();
  }, [load]);

  const { loading, booking, error } = state;

  async function handlePaymentStatusSelect(newStatus) {
    if (!booking) return;
    const isWalkIn = booking.source === "walk-in" || booking.source === "walkin";
    const totalAmount = Number(booking.totalAmount || 0);
    const amountPaid = Number(booking.amountPaid || 0);
    const balanceAmount = Number(booking.balanceAmount ?? Math.max(0, totalAmount - amountPaid));
    const isAdvance =
      !isWalkIn &&
      (booking.paymentStatus === "partial" ||
        (amountPaid > 0 && (totalAmount > amountPaid || balanceAmount > 0)));
    const currentEffective = isAdvance
      ? "partial"
      : (booking.paymentStatus === "paid" && balanceAmount <= 0)
      ? "paid"
      : booking.paymentStatus;

    if (newStatus === currentEffective) return;

    if (newStatus === "paid") {
      setPaymentModal({
        targetStatus: "paid",
        title: "Change to Fully Paid?",
        message: `Mark this booking as Fully Paid? This will set the paid amount to ${formatINR(booking.totalAmount)} and clear any remaining balance.`,
        amountPaid: Number(booking.totalAmount),
      });
      return;
    }

    if (newStatus === "partial") {
      const defaultAdvance = Number(
        booking.advanceAmount || (amountPaid > 0 ? amountPaid : Math.round(Number(booking.totalAmount) * 0.3))
      );
      setPaymentModal({
        targetStatus: "partial",
        title: "Change to Advance Paid?",
        message: `Mark this booking as Advance Paid? Amount to record as advance is ${formatINR(defaultAdvance)}.`,
        amountPaid: defaultAdvance,
      });
      return;
    }

    if (newStatus === "unpaid") {
      setPaymentModal({
        targetStatus: "unpaid",
        title: "Change to Unpaid?",
        message: "Reset payment status to Unpaid and set amount paid to ₹0?",
        amountPaid: 0,
        danger: true,
      });
      return;
    }
  }

  async function confirmPaymentStatusChange() {
    if (!paymentModal || !booking) return;
    setUpdatingPayment(true);
    try {
      await adminUpdateBookingPaymentStatus(booking.id, {
        paymentStatus: paymentModal.targetStatus,
        amountPaid: paymentModal.amountPaid,
      });
      toast.success(`Payment status changed to ${PAYMENT_STATUS_META[paymentModal.targetStatus]?.label || paymentModal.targetStatus}.`);
      await load();
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setUpdatingPayment(false);
      setPaymentModal(null);
    }
  }

  async function handleVerifyUpi(paymentId, approved) {
    setVerifyingPayment(true);
    try {
      const p = booking?.payments?.find((x) => x.id === paymentId);
      const isAdvance = Number(booking?.totalAmount || 0) > Number(p?.amount || 0);
      await adminVerifyUpiPayment(booking.id, { paymentId, approved });
      toast.success(
        approved
          ? isAdvance
            ? "UPI advance payment approved! Booking marked as Advance Paid."
            : "UPI payment verified! Booking confirmed and marked as Fully Paid."
          : "Payment marked as rejected."
      );
      await load();
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setVerifyingPayment(false);
    }
  }

  if (loading && !booking) {
    return (
      <div className="rounded-2xl border border-line bg-white p-12 shadow-card">
        <LuxuryLoader />
      </div>
    );
  }
  if (error || !booking) {
    const isNotFound = error?.code === "not_found" || error?.status === 404;
    return (
      <ErrorState
        title={
          error?.code === "no_booking"
            ? "No booking selected"
            : isNotFound
            ? "Booking not found"
            : "We could not load this booking"
        }
        body={
          error?.code === "no_booking"
            ? "Please select a booking from the list to view or manage its details."
            : isNotFound
            ? "The requested booking could not be found in the database. Please select an existing booking from the bookings list."
            : error
            ? getAdminErrorMessage(error)
            : "We could not find the requested booking."
        }
        action={
          <>
            {error?.code !== "no_booking" && !isNotFound && (
              <Button variant="outline" onClick={load}>Try again</Button>
            )}
            <LinkButton plain href="/admin/bookings" variant="primary">Back to bookings</LinkButton>
          </>
        }
      />
    );
  }

  // The backend says which moves are allowed; the built-in map is only a fallback hint.
  const allowed = booking?.allowedTransitions || (booking?.status ? BOOKING_TRANSITIONS[booking.status] : []) || [];

  async function applyStatus() {
    if (pending === "checked_out") {
      if (booking.paymentStatus !== "paid") {
        const remaining = booking.balanceAmount ?? Math.max(0, Number(booking.totalAmount || 0) - Number(booking.amountPaid || 0));
        toast.error(
          `Checkout cannot be completed: Booking is not fully paid. Outstanding balance: ${formatINR(remaining)}. Please collect payment and change status to Fully Paid first.`
        );
        setPending(null);
        return;
      }
    }

    try {
      const updated =
        pending === "cancelled" ? await adminCancelBooking(booking.id) : await adminUpdateBookingStatus(booking.id, pending);
      const nextBooking = updated || (await adminGetBooking(booking.id));
      setState({ loading: false, booking: nextBooking, error: null });
      toast.success("Booking updated.");
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title={`Booking ${booking.reference}`}
        description={`Created ${formatDateTimeIST(booking.createdAt, "en")} (IST) · ${booking.source === "walk-in" ? "Walk-in" : "Online"}${booking.roomNumber ? ` · Room ${booking.roomNumber}` : ""}`}
        actions={
          <>
            {allowed
              .filter((s) => s !== "cancelled")
              .map((s) => (
                <Button
                  key={s}
                  onClick={() => {
                    if (s === "checked_out" && booking.paymentStatus !== "paid") {
                      const bal =
                        booking.balanceAmount ??
                        Math.max(0, Number(booking.totalAmount || 0) - Number(booking.amountPaid || 0));
                      toast.error(
                        `Checkout requires Fully Paid status. Outstanding balance: ${formatINR(
                          bal
                        )}. Please change payment status to Fully Paid first.`
                      );
                      return;
                    }
                    setPending(s);
                  }}
                  variant={s === "checked_out" && booking.paymentStatus !== "paid" ? "outline" : undefined}
                  title={
                    s === "checked_out" && booking.paymentStatus !== "paid"
                      ? "Payment must be Fully Paid before checkout"
                      : undefined
                  }
                >
                  {ACTION_LABEL[s] || s}
                </Button>
              ))}
            {allowed.includes("cancelled") ? (
              <Button variant="danger" onClick={() => setPending("cancelled")}>
                {ACTION_LABEL.cancelled}
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => window.print()} className="print:hidden">
              <Printer className="h-4 w-4" aria-hidden="true" /> Print Receipt
            </Button>
            <LinkButton plain href="/admin/bookings" variant="outline">
              Back
            </LinkButton>
          </>
        }
      />

      {/* Online Advance Payment Verification Alert Banner */}
      {(() => {
        const pendingUpi = booking.payments?.find(
          (p) => p.status === "pending" || p.status === "pending_verification"
        );
        const notesUtrMatch = !pendingUpi && booking.notes ? booking.notes.match(/UTR:\s*([A-Za-z0-9_-]+)/i) : null;
        const notesUtr = notesUtrMatch ? notesUtrMatch[1] : null;

        if (!pendingUpi && !notesUtr) return null;

        const utrDisplay = pendingUpi?.reference || notesUtr;
        const advanceAmount = pendingUpi?.amount || booking.advanceAmount || Math.round(Number(booking.totalAmount) * 0.3);

        return (
          <div className="mb-6 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-100/50 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm mt-0.5">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-amber-950">
                      Online Advance Payment Awaiting Verification
                    </h3>
                    <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-900 border border-amber-400/80">
                      Action Required
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-amber-900/90 leading-relaxed">
                    Guest submitted UPI advance payment of{" "}
                    <span className="font-bold text-primary-950">{formatINR(advanceAmount)}</span>. UTR Reference:{" "}
                    <span className="font-mono font-black text-amber-950 bg-amber-200/80 px-2 py-0.5 rounded border border-amber-300">
                      {utrDisplay}
                    </span>
                    . Please verify this transaction in your bank account / UPI app, then approve below.
                  </p>
                </div>
              </div>

              {pendingUpi ? (
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
                  <Button
                    variant="success"
                    size="sm"
                    loading={verifyingPayment}
                    onClick={() => handleVerifyUpi(pendingUpi.id, true)}
                    className="font-bold gap-1.5 shadow-sm"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve Advance Payment
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={verifyingPayment}
                    onClick={() => handleVerifyUpi(pendingUpi.id, false)}
                    className="font-bold gap-1.5"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        );
      })()}

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="stay-title">
          <h2 id="stay-title" className="mb-2 text-lg font-semibold text-primary-900">Stay</h2>
          <dl className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
            <Row label="Status"><MetaBadge value={booking.status} meta={BOOKING_STATUS_META} /></Row>
            <Row label="Room">{booking.roomName}</Row>
            <Row label="Room No.">
              {booking.roomNumber ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#102B50] px-3 py-1 text-xs font-bold text-[#E4C987] font-mono shadow-xs">
                  {booking.roomNumber}
                </span>
              ) : (
                <span className="text-muted italic">Unassigned</span>
              )}
            </Row>
            <Row label="Check-in">{formatDate(booking.checkIn, "en")}</Row>
            <Row label="Check-out">{formatDate(booking.checkOut, "en")}</Row>
            <Row label="Nights">{booking.nights}</Row>
            <Row label="Guests">{`${booking.adults} adult(s)${booking.children ? `, ${booking.children} child(ren)` : ""} · ${booking.rooms} room(s)`}</Row>
            <Row label="Notes">{booking.notes}</Row>
          </dl>
        </section>

        <section aria-labelledby="guest-title">
          <h2 id="guest-title" className="mb-2 text-lg font-semibold text-primary-900">Guest</h2>
          <dl className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
            <Row label="Name">{booking.guest?.name}</Row>
            <Row label="Phone">{booking.guest?.phone ? <a className="text-primary underline" href={`tel:+91${booking.guest.phone}`}>{booking.guest.phone}</a> : null}</Row>
            <Row label="Email">{booking.guest?.email}</Row>
            <Row label="ID type">{booking.guest?.idType}</Row>
          </dl>
        </section>

        <section aria-labelledby="pay-title">
          {(() => {
            const isWalkIn = booking.source === "walk-in" || booking.source === "walkin";
            const totalAmount = Number(booking.totalAmount || 0);
            const amountPaid = Number(booking.amountPaid || 0);
            const balanceAmount = Number(booking.balanceAmount ?? Math.max(0, totalAmount - amountPaid));
            const isAdvance =
              !isWalkIn &&
              (booking.paymentStatus === "partial" ||
                (amountPaid > 0 && (totalAmount > amountPaid || balanceAmount > 0)));
            const effectivePaymentStatus = isAdvance
              ? "partial"
              : (booking.paymentStatus === "paid" && balanceAmount <= 0)
              ? "paid"
              : booking.paymentStatus;

            return (
              <>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 id="pay-title" className="text-lg font-semibold text-primary-900">Payment</h2>
                  <div className="flex items-center gap-2">
                    <label htmlFor="manual-payment-select" className="text-xs font-semibold text-muted">
                      Change Status:
                    </label>
                    <select
                      id="manual-payment-select"
                      value={effectivePaymentStatus}
                      onChange={(e) => handlePaymentStatusSelect(e.target.value)}
                      disabled={updatingPayment}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-primary-950 shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 cursor-pointer"
                    >
                      <option value="unpaid">Unpaid</option>
                      {effectivePaymentStatus === "pending" && <option value="pending">Pending verification</option>}
                      {!isWalkIn && <option value="partial">Advance paid</option>}
                      <option value="paid">Fully paid</option>
                    </select>
                  </div>
                </div>
                <dl className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
                  <Row label="Payment status">
                    <div className="flex flex-wrap items-center gap-2">
                      <MetaBadge value={effectivePaymentStatus} meta={PAYMENT_STATUS_META} />
                      {effectivePaymentStatus === "partial" && amountPaid > 0 ? (
                        <span className="text-xs font-bold text-sky-800">
                          ({formatINR(amountPaid)} paid)
                        </span>
                      ) : null}
                    </div>
                  </Row>
                  <Row label="Total">{formatINR(totalAmount)}</Row>
                  <Row label="Paid">{formatINR(amountPaid)}</Row>
                  <Row label="Balance">
                    <span className={balanceAmount > 0 ? "font-bold text-amber-700" : "font-bold text-emerald-700"}>
                      {formatINR(balanceAmount)}
                    </span>
                  </Row>
                </dl>
              </>
            );
          })()}

          {/* Pending UPI Payment Verification Action Card */}
          {booking.payments?.filter((p) => p.status === "pending" || p.status === "pending_verification").map((p) => (
            <div key={p.id} className="mt-3 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900 border border-amber-500/30">
                    Awaiting UPI Verification
                  </span>
                  <div className="mt-2">
                    <p className="text-xs text-muted font-medium">Guest Submitted UTR:</p>
                    <p className="font-mono text-lg font-black text-primary-950 tracking-wider flex items-center gap-2">
                      {p.reference || "No UTR recorded"}
                      {p.reference && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(p.reference);
                            toast.success("UTR copied!");
                          }}
                          className="text-xs text-muted hover:text-ink"
                          title="Copy UTR"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </p>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Amount: <span className="font-bold text-primary-900">{formatINR(p.amount)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-center">
                  <Button
                    variant="success"
                    size="sm"
                    loading={verifyingPayment}
                    onClick={() => handleVerifyUpi(p.id, true)}
                    className="font-bold gap-1.5"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {Number(booking.totalAmount) > Number(p.amount) ? "Approve Advance Payment" : "Approve Payment"}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={verifyingPayment}
                    onClick={() => handleVerifyUpi(p.id, false)}
                    className="font-bold gap-1.5"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {booking.payments?.length ? (
            <ul className="mt-3 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white text-sm">
              {booking.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                  <span className="capitalize font-medium">
                    {p.method} ·{" "}
                    <span
                      className={
                        p.status === "paid"
                          ? "text-emerald-700 font-bold"
                          : p.status === "failed"
                          ? "text-rose-700 font-bold"
                          : "text-amber-700 font-bold"
                      }
                    >
                      {p.status === "paid" ? "Paid" : p.status === "pending" ? "Pending" : p.status}
                    </span>
                    {p.reference ? ` · Ref: ${p.reference}` : ""}
                  </span>
                  <span>
                    {formatINR(p.amount)}
                    {p.paidAt ? ` · ${formatDateTimeIST(p.paidAt, "en")}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section aria-labelledby="history-title">
          <h2 id="history-title" className="mb-2 text-lg font-semibold text-primary-900">History</h2>
          <ol className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white text-sm">
            {(booking.history || []).map((h, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                <MetaBadge value={h.status} meta={BOOKING_STATUS_META} />
                <span className="text-muted">{formatDateTimeIST(h.at, "en")} · {h.by}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title={pending === "cancelled" ? "Cancel this booking?" : `${ACTION_LABEL[pending] || "Change status"}?`}
        message={
          pending === "cancelled"
            ? "The guest's room will be released. If money was paid, remember to process the refund as per the lodge policy."
            : `The booking will be marked as "${BOOKING_STATUS_META[pending]?.label || pending}".`
        }
        confirmLabel={ACTION_LABEL[pending] || "Confirm"}
        danger={pending === "cancelled"}
        onConfirm={applyStatus}
      />

      <ConfirmDialog
        open={Boolean(paymentModal)}
        onClose={() => setPaymentModal(null)}
        title={paymentModal?.title || "Update Payment Status"}
        message={paymentModal?.message || ""}
        confirmLabel={updatingPayment ? "Updating..." : "Update Payment"}
        danger={Boolean(paymentModal?.danger)}
        onConfirm={confirmPaymentStatusChange}
      />
    </>
  );
}
