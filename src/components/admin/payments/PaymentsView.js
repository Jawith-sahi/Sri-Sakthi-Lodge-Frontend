"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Info,
  QrCode,
  Save,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
} from "lucide-react";
import QRCode from "qrcode";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";
import { MetaBadge } from "@/components/ui/StatusBadge";
import { Spinner } from "@/components/ui/Spinner";
import { adminGetUpiConfig, adminUpdateUpiConfig } from "@/lib/api/payments.api";
import { clearUpiCache } from "@/lib/api/rooms.api";
import { uploadImage } from "@/lib/api/gallery.api";
import { getAdminErrorMessage } from "@/lib/api/errors";

export function PaymentsView() {
  const [config, setConfig] = useState({
    enabled: true,
    allowPayAtHotel: true,
    upiId: "srisakthi@ybl",
    payeeName: "Sri Sakthi Lodge",
    qrCodeUrl: "",
    advancePercent: 100,
    instructions: "Scan with any UPI app (GPay / PhonePe / Paytm / BHIM) and pay the advance. Enter the UTR reference to confirm.",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewQr, setPreviewQr] = useState("");
  const fileInputRef = useRef(null);

  // Load current UPI settings from backend
  useEffect(() => {
    let alive = true;
    adminGetUpiConfig()
      .then((data) => {
        if (alive && data) {
          const allowPay = data.allowPayAtHotel !== undefined ? Boolean(data.allowPayAtHotel) : false;
          setConfig((prev) => ({
            ...prev,
            ...data,
            allowPayAtHotel: allowPay,
            enabled: true,
            upiId: data.upiId || prev.upiId,
            payeeName: data.payeeName || prev.payeeName,
          }));
        }
      })
      .catch((e) => {
        console.warn("Could not load UPI settings:", e);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Generate live preview QR code whenever UPI ID or payee name changes
  useEffect(() => {
    const vpa = config.upiId || "srisakthi@ybl";
    const name = encodeURIComponent(config.payeeName || "Sri Sakthi Lodge");
    const sampleLink = `upi://pay?pa=${vpa}&pn=${name}&am=1000.00&cu=INR&tn=Sample%20Booking`;

    QRCode.toDataURL(sampleLink, {
      errorCorrectionLevel: "M",
      margin: 1.5,
      width: 256,
      color: {
        dark: "#102B50",
        light: "#FFFFFF",
      },
    })
      .then((url) => setPreviewQr(url))
      .catch(() => {});
  }, [config.upiId, config.payeeName]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isPayAtHotelAllowed = Boolean(config.allowPayAtHotel);
      const payload = {
        ...config,
        enabled: true,
        allowPayAtHotel: isPayAtHotelAllowed,
        advancePercent:
          config.advancePercent === "" || config.advancePercent == null
            ? 0
            : Math.max(0, Math.min(100, Number(config.advancePercent))),
      };
      await adminUpdateUpiConfig(payload);
      clearUpiCache();
      setConfig(payload);
      toast.success("Payment configuration saved successfully. Live guest checkout updated.");
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleQrUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      if (res?.url) {
        setConfig((c) => ({ ...c, qrCodeUrl: res.url }));
        toast.success("Physical Standee QR code image uploaded successfully.");
      }
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeQr = () => {
    setConfig((c) => ({ ...c, qrCodeUrl: "" }));
    toast.info("Custom Standee QR removed. System will auto-generate dynamic QR with exact booking amounts.");
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" variant="gold" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="UPI & Payments Module"
        description="Standalone control panel for Sri Sakthi Lodge direct UPI payment gateway, merchant VPA ID, physical standee QR stand, and advance collection percentages."
      />

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Online Advance (UPI)</span>
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
          </div>
          <p className="mt-2 text-xl font-black text-primary-950">Constant</p>
          <p className="mt-0.5 text-xs text-muted">Always active for online booking</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Current UPI ID</span>
          <p className="mt-2 text-lg font-mono font-black text-primary-950 truncate">{config.upiId}</p>
          <p className="mt-0.5 text-xs text-muted">Payee: {config.payeeName}</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Advance Requirement</span>
          <p className="mt-2 text-xl font-black text-primary-950">
            {Number(config.advancePercent) === 0 ? "0% (Full Payment)" : `${config.advancePercent}%`}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {Number(config.advancePercent) === 0 ? "Full bill required upfront" : "Of total booking amount"}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Pay at Lodge Option</span>
            <div className={`h-2.5 w-2.5 rounded-full ${Boolean(config.allowPayAtHotel) ? "bg-emerald-500 ring-4 ring-emerald-500/20" : "bg-amber-500 ring-4 ring-amber-500/20"}`} />
          </div>
          <p className="mt-2 text-xl font-black text-primary-950">
            {Boolean(config.allowPayAtHotel) ? "Allowed" : "Disabled"}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {Boolean(config.allowPayAtHotel) ? "Guests can pay on arrival" : "Advance payment is mandatory"}
          </p>
        </div>
      </div>

      {/* Main Settings Form */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Configuration Form (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="rounded-2xl border border-[#C6A052]/30 bg-white p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C6A052]/15 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C6A052] to-[#F3DE9E] text-[#0E2442] shadow-sm">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-primary-900">UPI Payment Settings</h2>
                  <p className="text-xs text-muted">Configures the payment details and booking payment options shown to guests</p>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                Online Advance: Always Active (Constant)
              </span>
            </div>

            {/* Pay Advance Online notice */}
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-semibold text-emerald-950 text-sm">Pay Advance Online (UPI)</span>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Constant &amp; Active — Online guests will always be offered the secure UPI advance payment option.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md shrink-0">
                Constant
              </span>
            </div>

            {/* Optional Toggle: Reserve and Pay at the Lodge */}
            <div className="flex items-center justify-between rounded-xl border border-line bg-surface/50 p-4">
              <div>
                <span className="font-semibold text-primary-950 text-sm">Allow &apos;Reserve and pay at the lodge&apos;</span>
                <p className="text-xs text-muted mt-0.5">
                  When enabled, guests can choose &apos;Reserve and pay at the lodge&apos; (pay on arrival). When disabled, guests must pay the advance online.
                </p>
              </div>
              <Checkbox
                label=""
                checked={Boolean(config.allowPayAtHotel)}
                onChange={(e) => {
                  const val = e.target.checked;
                  setConfig((c) => ({
                    ...c,
                    allowPayAtHotel: val,
                  }));
                }}
              />
            </div>

            {/* UPI Details Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Lodge UPI ID (VPA)"
                hint="Your official UPI ID (e.g., srisakthi@ybl, yourphone@upi, or lodge@sbi)"
                required
                value={config.upiId}
                onChange={(e) => setConfig((c) => ({ ...c, upiId: e.target.value.trim() }))}
                placeholder="srisakthi@ybl"
              />
              <Input
                label="Payee / Account Name"
                hint="Business or account holder name shown in UPI apps"
                required
                value={config.payeeName}
                onChange={(e) => setConfig((c) => ({ ...c, payeeName: e.target.value }))}
                placeholder="Sri Sakthi Lodge"
              />
            </div>

            {/* Advance Percentage */}
            <div className="max-w-xs">
              <Input
                type="number"
                min={0}
                max={100}
                step={1}
                required
                label="Advance Payment Percentage (%)"
                hint="Percentage of total bill required as advance (0 = full payment / 100%, 30 = 30% advance, min: 0)"
                value={config.advancePercent !== undefined && config.advancePercent !== null ? config.advancePercent : 0}
                onBlur={(e) => {
                  if (e.target.value === "" || isNaN(Number(e.target.value))) {
                    setConfig((c) => ({ ...c, advancePercent: 0 }));
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  if (val === "") {
                    setConfig((c) => ({ ...c, advancePercent: 0 }));
                    return;
                  }
                  const num = Number(val);
                  setConfig((c) => ({
                    ...c,
                    advancePercent: isNaN(num) ? 0 : Math.max(0, Math.min(100, Math.floor(num))),
                  }));
                }}
              />
            </div>

            {/* Standee QR Upload */}
            <div className="rounded-2xl border-2 border-dashed border-[#C6A052]/30 bg-surface/40 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-primary-900 flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-[#C6A052]" />
                    Lodge Official Physical QR Standee Image
                  </p>
                  <p className="text-xs text-muted mt-1 max-w-md leading-relaxed">
                    Upload a photo of your physical Google Pay / PhonePe merchant standee. If uploaded, guests can toggle between the standee photo and the exact-amount QR.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleQrUpload}
                    className="hidden"
                    id="qr-upload-input"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-1.5"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Standee QR
                  </Button>
                  {config.qrCodeUrl ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={removeQr}
                      title="Remove Custom QR"
                      className="gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>
              </div>

              {config.qrCodeUrl ? (
                <div className="mt-4 flex items-center gap-4 rounded-xl bg-white p-3 border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={config.qrCodeUrl}
                    alt="Uploaded Standee QR"
                    className="h-24 w-24 object-contain rounded-lg border border-line"
                  />
                  <div>
                    <p className="text-xs font-bold text-emerald-800">Physical Standee QR Active</p>
                    <p className="text-xs text-muted mt-0.5 break-all">{config.qrCodeUrl}</p>
                    <span className="inline-block mt-1 text-[11px] text-[#8C6D32] bg-[#FFF9EE] px-2 py-0.5 rounded font-medium border border-[#C6A052]/20">
                      Guests can view this standee on the payment panel
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <Info className="h-4 w-4 text-[#C6A052] shrink-0" />
                  <span>No custom standee uploaded. The system will dynamically generate an exact amount QR code.</span>
                </div>
              )}
            </div>

            {/* Payment Instructions for Guest */}
            <div>
              <Textarea
                label="Payment Instructions for Guests"
                hint="Displayed right beneath the QR code during guest checkout"
                rows={3}
                value={config.instructions}
                onChange={(e) => setConfig((c) => ({ ...c, instructions: e.target.value }))}
              />
            </div>

            {/* Action Bar */}
            <div className="flex justify-end pt-2 border-t border-line">
              <Button type="submit" loading={saving} className="gap-2 font-bold px-6">
                <Save className="h-4 w-4" />
                Save UPI Settings
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Guest Checkout Preview */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#C6A052]/30 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-primary-900 border-b border-line pb-3 mb-4">
              <ShieldCheck className="h-4 w-4 text-[#C6A052]" />
              Guest Checkout Preview
            </div>
            <p className="text-xs text-muted leading-relaxed mb-4">
              This is how your UPI details and QR code will appear to customers booking online on desktop and mobile:
            </p>

            {/* Simulated Checkout Box */}
            <div className="rounded-xl border border-line bg-surface p-4 flex flex-col items-center text-center">
              <div className="rounded-xl border border-[#C6A052]/40 bg-white p-2.5 shadow-xs mb-3">
                {previewQr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewQr} alt="Preview QR" className="h-36 w-36 object-contain" />
                ) : (
                  <div className="flex h-36 w-36 items-center justify-center">
                    <Spinner size="md" variant="gold" />
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-primary-950">{config.payeeName}</p>
              <div className="mt-1 flex items-center justify-center gap-1.5 font-mono text-xs font-semibold text-[#8C6D32] bg-[#FFF9EE] px-2.5 py-1 rounded-md border border-[#C6A052]/20">
                <span>{config.upiId}</span>
              </div>
              <p className="mt-3 text-[11px] text-muted leading-tight">
                Scan with GPay, PhonePe, Paytm, or BHIM.
              </p>
            </div>

            <div className="mt-4 rounded-xl bg-amber-50/60 border border-amber-300/40 p-3 text-xs text-amber-900 leading-relaxed">
              <strong>Tip:</strong> After saving, test your UPI ID by opening <a href="/en/booking" target="_blank" className="underline font-bold">Booking</a> in a private window to verify your phone app opens smoothly.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

