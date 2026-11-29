"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Info,
  ShieldCheck,
  Smartphone,
  QrCode as QrIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { formatINR } from "@/lib/utils/format";
import { getPublicUpiConfig, submitUpiPayment } from "@/lib/api/payments.api";
import { lodge } from "@/config/lodge";
import { toast } from "sonner";

/**
 * Industrial-standard UPI Payment Panel
 * - Dynamic QR Code generated client-side via `qrcode` (100% reliable, zero external dependencies)
 * - Support for Admin's custom uploaded QR Code standee image
 * - Mobile detection: device-aware "Open UPI App" + Desktop guide modal
 * - Robust UTR submission hooked to backend `sp_Payments_SubmitUpi`
 * - Header-consistent luxury gold buttons and interactions
 */
export function PaymentPanel({
  reference,
  token,
  advanceAmount,
  onVerified,
  guest,
  onConfirmPayment,
  onBack,
}) {
  const locale = useLocale();
  const tAll = useTranslations();

  // UPI settings from backend, with local fallbacks
  const [upiSettings, setUpiSettings] = useState({
    enabled: true,
    upiId: lodge.upiId || "srisakthi@ybl",
    payeeName: lodge.upiName || "Sri Sakthi Lodge",
    qrCodeUrl: "",
    instructions: "",
    advancePercent: 100,
    advancePercentage: 100,
  });

  const [qrDataUrl, setQrDataUrl] = useState("");
  const [activeQrTab, setActiveQrTab] = useState("dynamic"); // 'dynamic' | 'custom'
  const [utr, setUtr] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [utrError, setUtrError] = useState("");
  const [desktopModalOpen, setDesktopModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile environment safely on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsMobile(/Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    }
  }, []);

  // Fetch live UPI config from backend
  useEffect(() => {
    let alive = true;
    getPublicUpiConfig()
      .then((cfg) => {
        if (alive && cfg) {
          setUpiSettings((prev) => ({
            ...prev,
            ...cfg,
            upiId: cfg.upiId || prev.upiId,
            payeeName: cfg.payeeName || prev.payeeName,
            advancePercent: cfg.advancePercent ?? cfg.advancePercentage ?? prev.advancePercent,
            advancePercentage: cfg.advancePercentage ?? cfg.advancePercent ?? prev.advancePercentage,
          }));
          if (cfg.qrCodeUrl) {
            setActiveQrTab("custom");
          }
        }
      })
      .catch(() => {
        // Fall back to lodge.js defaults if offline/unreachable
      });
    return () => {
      alive = false;
    };
  }, []);

  const upiId = upiSettings.upiId || "srisakthi@ybl";
  const upiName = encodeURIComponent(upiSettings.payeeName || "Sri Sakthi Lodge");
  const upiNote = encodeURIComponent(
    reference
      ? `Booking ${reference}`
      : guest?.name
      ? `Lodge Stay - ${guest.name.trim().slice(0, 15)}`
      : "Sri Sakthi Lodge Stay"
  );
  const upiAmount = Number(advanceAmount || 0).toFixed(2);
  const amountText = formatINR(advanceAmount, locale);

  // Standard UPI deep-link
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${upiName}&am=${upiAmount}&cu=INR&tn=${upiNote}`;

  // Generate dynamic QR Code via `qrcode` package
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(upiLink, {
      width: 240,
      margin: 2,
      color: {
        dark: "#0E2442",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (alive) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error("QR Code generation failed:", err);
      });
    return () => {
      alive = false;
    };
  }, [upiLink]);

  function handleCopy() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(upiId).then(() => {
        setCopied(true);
        toast.success("UPI ID copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }

  function handleOpenUpiClick(e) {
    if (!isMobile) {
      // Desktop: Prevent default protocol handler failure & display friendly guide
      e.preventDefault();
      handleCopy();
      setDesktopModalOpen(true);
    }
    // On mobile, native browser will navigate to `upi://pay?...` opening GPay/PhonePe/Paytm
  }

  async function handleSubmit() {
    const clean = utr.trim();
    if (!clean) {
      setUtrError("Please enter the 12-digit UTR / Transaction ID from your UPI app.");
      return;
    }
    if (clean.length < 6) {
      setUtrError("UTR must be at least 6 characters (usually 12 digits).");
      return;
    }
    setUtrError("");
    setSubmitting(true);

    try {
      if (onConfirmPayment) {
        // Create booking and record payment atomically upon clicking this confirmation button
        const booking = await onConfirmPayment(clean);
        setSubmitted(true);
        toast.success("Payment reference submitted and booking confirmed!");
        setTimeout(() => {
          const targetRef =
            booking?.reference ||
            booking?.Reference ||
            reference ||
            (typeof window !== "undefined" ? sessionStorage.getItem("last_booking_reference") : "") ||
            "";
          const targetToken =
            booking?.accessToken ||
            booking?.token ||
            (typeof window !== "undefined" && targetRef ? sessionStorage.getItem(`booking_token_${targetRef}`) : "") ||
            "";

          if (typeof window !== "undefined" && targetRef) {
            sessionStorage.setItem("last_booking_reference", targetRef);
            if (targetToken) {
              sessionStorage.setItem(`booking_token_${targetRef}`, targetToken);
            }
          }

          if (onVerified) {
            onVerified({ utr: clean, reference: targetRef, token: targetToken });
          } else if (typeof window !== "undefined" && targetRef) {
            const tokenQuery = targetToken ? `&token=${encodeURIComponent(targetToken)}` : "";
            window.location.href = `/booking/success?ref=${encodeURIComponent(targetRef)}${tokenQuery}`;
          }
        }, 1200);
      } else {
        await submitUpiPayment({
          bookingReference: reference,
          utr: clean,
          amount: Number(advanceAmount),
        });
        toast.success("Payment reference submitted successfully!");
        setSubmitted(true);
        setTimeout(() => onVerified?.({ utr: clean, reference }), 1000);
      }
    } catch (err) {
      console.error("Payment confirmation error:", err);
      const errMsg = err?.message || "Failed to confirm booking. Please try again.";
      setUtrError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/80 p-8 text-center shadow-lg animate-in fade-in zoom-in-95 duration-300">
        <CheckCircle2 className="mx-auto mb-3.5 h-14 w-14 text-emerald-600" />
        <h2 className="font-serif text-2xl font-bold text-emerald-900">Payment Submitted & Booking Confirmed!</h2>
        <p className="mt-2 text-sm text-emerald-800 leading-relaxed max-w-md mx-auto">
          Your UTR reference <span className="font-mono font-bold bg-emerald-100 px-2 py-0.5 rounded text-emerald-950">{utr.trim()}</span> has been recorded.
          Redirecting to your booking confirmation…
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#C6A052]/25 bg-white dark:bg-[#101C30] shadow-xl overflow-hidden transition-all">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0E2442] via-[#14355E] to-[#0E2442] px-6 py-5 border-b border-[#C6A052]/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C6A052] to-[#F3DE9E] text-[#0E2442] shadow-sm">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-white tracking-wide">Pay via UPI</h2>
              <p className="text-xs text-[#E4C987] font-medium mt-0.5">Instant booking with zero gateway fees</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#F3DE9E] border border-white/10">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 100% Secure
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Amount Box */}
        <div className="rounded-2xl bg-gradient-to-r from-[#FFFDF7] via-[#FFF9EE] to-[#FFFDF7] border-2 border-[#C6A052]/40 px-6 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D32]">
              {(() => {
                const pct = Number(upiSettings.advancePercentage ?? upiSettings.advancePercent);
                if (pct > 0 && pct < 100) {
                  return `Advance Amount to Pay (${pct}% Advance Payment)`;
                }
                return "Advance Amount to Pay (Advance Payment)";
              })()}
            </span>
            {reference ? (
              <p className="text-xs text-muted mt-0.5">Booking Ref: <span className="font-mono font-bold text-primary-900">{reference}</span></p>
            ) : guest?.name ? (
              <p className="text-xs text-muted mt-0.5">Guest: <span className="font-semibold text-primary-900">{guest.name}</span>{guest.phone ? ` · ${guest.phone}` : ""}</p>
            ) : (
              <p className="text-xs text-muted mt-0.5">Status: <span className="font-semibold text-amber-700">Awaiting payment to confirm</span></p>
            )}
          </div>
          <span className="font-serif text-3xl sm:text-4xl font-black text-[#0E2442] tracking-tight">{amountText}</span>
        </div>

        {/* QR Code and Pay Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* QR Container */}
          <div className="flex flex-col items-center">
            {/* If admin uploaded custom QR and dynamic is available, allow toggle */}
            {upiSettings.qrCodeUrl ? (
              <div className="mb-2.5 flex rounded-lg bg-surface p-1 border border-line text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveQrTab("custom")}
                  className={`rounded-md px-3 py-1 transition-all ${
                    activeQrTab === "custom" ? "bg-white text-primary-900 shadow-xs" : "text-muted hover:text-ink"
                  }`}
                >
                  Lodge Standee QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQrTab("dynamic")}
                  className={`rounded-md px-3 py-1 transition-all ${
                    activeQrTab === "dynamic" ? "bg-white text-primary-900 shadow-xs" : "text-muted hover:text-ink"
                  }`}
                >
                  Exact Amount QR
                </button>
              </div>
            ) : null}

            <div className="relative rounded-2xl border-2 border-[#C6A052]/50 bg-white p-3.5 shadow-md">
              {activeQrTab === "custom" && upiSettings.qrCodeUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={upiSettings.qrCodeUrl}
                  alt="Lodge Official UPI QR"
                  className="h-48 w-48 object-contain rounded-lg"
                />
              ) : qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="UPI QR Code with exact amount"
                  className="h-48 w-48 object-contain rounded-lg"
                />
              ) : (
                <div className="flex h-48 w-48 items-center justify-center">
                  <Spinner size="lg" variant="gold" />
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs text-muted font-medium flex items-center gap-1.5 text-center">
              <QrIcon className="h-3.5 w-3.5 text-[#C6A052]" />
              Scan with GPay, PhonePe, Paytm, or any UPI app
            </p>
          </div>

          {/* Right Column: UPI Details & Action */}
          <div className="flex flex-col justify-center gap-4">
            {/* Payee Info */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Lodge Payee Name</p>
              <p className="text-base font-bold text-primary-900">{upiSettings.payeeName}</p>
            </div>

            {/* UPI ID with One-Click Copy */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1.5">UPI ID (VPA)</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 overflow-hidden text-ellipsis rounded-xl bg-surface border-2 border-line px-3 py-2.5 font-mono text-xs sm:text-sm font-bold text-primary-900 select-all">
                  {upiId}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy UPI ID"
                  className="shrink-0 flex items-center gap-1.5 rounded-xl border border-[#C6A052]/40 bg-white px-3 py-2.5 text-xs font-bold text-[#8C6D32] hover:bg-[#FFF9EE] hover:border-[#C6A052] transition-all shadow-xs active:scale-95"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            {/* Open UPI App Button */}
            <div>
              <a
                href={upiLink}
                onClick={handleOpenUpiClick}
                className="group relative flex w-full select-none items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] py-3 px-4 text-xs font-black uppercase tracking-wider text-[#102B50] shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:from-[#E2B755] hover:via-white hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_30px_rgba(255,235,160,0.9),0_6px_20px_rgba(16,43,80,0.4)] active:scale-[0.98]"
              >
                <ExternalLink className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-115" />
                <span>{isMobile ? "Open UPI App on Phone" : "Open UPI App"}</span>
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
              </a>
              <p className="mt-1.5 text-[11px] text-muted text-center leading-relaxed">
                {isMobile
                  ? "Tap to launch Google Pay, PhonePe, or Paytm installed on your phone."
                  : "On a computer? Scan the QR code with your phone camera or UPI app."}
              </p>
            </div>
          </div>
        </div>

        {/* Step by step guide */}
        <div className="rounded-2xl bg-surface/80 border border-line p-4.5">
          <p className="text-xs font-bold uppercase tracking-wider text-primary-900 mb-3 flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#C6A052]" />
            How to Complete Your Payment
          </p>
          <ol className="grid gap-2 text-xs sm:text-sm text-ink sm:grid-cols-2">
            {[
              "Scan the QR code above with any UPI app.",
              `Pay exact advance amount: ${amountText}.`,
              "Copy the 12-digit UTR / Reference ID from payment history.",
              "Paste the UTR number below and click confirm.",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="shrink-0 flex h-5 w-5 rounded-full bg-[#0E2442] text-white text-[11px] font-bold items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* UTR Input Field */}
        <div className="space-y-2">
          <Input
            label="UTR / UPI Transaction Reference Number"
            hint="You can find this 12-digit number in Google Pay / PhonePe / Paytm transaction details."
            required
            value={utr}
            onChange={(e) => {
              setUtr(e.target.value);
              setUtrError("");
            }}
            placeholder="e.g. 426111234567"
            error={utrError}
            maxLength={35}
            className="font-mono text-base tracking-wider"
          />
        </div>

        {/* Action Buttons: Back + Confirm */}
        <div className="flex flex-col-reverse sm:flex-row items-center gap-3 pt-1">
          {onBack ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={submitting}
              onClick={onBack}
              className="w-full sm:w-auto font-semibold px-6"
            >
              ← Back to Summary
            </Button>
          ) : null}
          <Button
            type="button"
            variant="accent"
            size="lg"
            fullWidth
            disabled={submitting || !utr.trim()}
            onClick={handleSubmit}
            className="flex-1 text-sm font-black uppercase tracking-wider shadow-gold"
          >
            {submitting ? <Spinner className="h-5 w-5 mr-2" label="Confirming booking…" /> : null}
            {submitting ? "Confirming Booking…" : "I'VE PAID — CONFIRM BOOKING"}
          </Button>
        </div>

        {/* Security Assurance */}
        <p className="flex items-center justify-center gap-2 text-xs text-muted text-center pt-1">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>The lodge verifies each UTR directly in their bank account for your security.</span>
        </p>
      </div>

      {/* Desktop Help Modal */}
      <Modal
        open={desktopModalOpen}
        onClose={() => setDesktopModalOpen(false)}
        title="Pay with Mobile UPI App"
      >
        <div className="space-y-4 text-sm text-ink">
          <div className="rounded-xl bg-[#FFF9EE] border border-[#C6A052]/30 p-4">
            <p className="font-semibold text-primary-950">
              UPI applications (Google Pay, PhonePe, Paytm, BHIM) run on mobile devices.
            </p>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              To pay from this computer, open your smartphone's camera or UPI app and scan the QR code displayed on the screen.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Lodge UPI ID</p>
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-primary-900 text-sm">{upiId}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-semibold text-accent-700 hover:underline"
              >
                {copied ? "Copied!" : "Copy ID"}
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={() => setDesktopModalOpen(false)}>
              Got it, I'll scan the QR
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
