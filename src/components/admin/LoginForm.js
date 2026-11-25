"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  User,
} from "lucide-react";
import { lodge } from "@/config/lodge";
import { login } from "@/lib/api/auth.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { setAdminHint } from "@/lib/auth/session";
import { loginSchema } from "@/lib/schemas";

function safeNext(value) {
  // Only allow same-site admin paths (prevents open redirects)
  return value && /^\/admin\/(?!login)[\w\-/]*$/.test(value) ? value : "/admin/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = async (values) => {
    setError("");
    try {
      await login(values);
      setAdminHint();
      router.replace(safeNext(params.get("next")));
    } catch (err) {
      setError(
        err.code === "unauthorized" || err.code === "validation"
          ? "Invalid username or password. Please verify your credentials."
          : getAdminErrorMessage(err)
      );
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col lg:flex-row bg-[#081220] text-slate-100 overflow-x-hidden selection:bg-[#C6A052] selection:text-[#081220]">
      {/* Dynamic Background Ambient Lighting */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 h-[30rem] w-[30rem] rounded-full bg-[#C6A052]/10 blur-[130px]" />
        <div className="absolute top-1/3 -right-32 h-[36rem] w-[36rem] rounded-full bg-[#1C4675]/30 blur-[150px]" />
        <div className="absolute -bottom-32 left-1/2 h-[28rem] w-[28rem] rounded-full bg-[#C6A052]/10 blur-[120px]" />
      </div>

      {/* ========================================================================= */}
      {/* LEFT COLUMN: Balanced 50% Luxury Showcase Panel (visible on lg+ screens) */}
      {/* ========================================================================= */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between p-12 xl:p-16 z-10 border-r border-[#1C4675]/40 overflow-hidden">
        {/* Background Image with Dark Vignette */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero.jpg"
            alt="Sri Sakthi Lodge Exterior & Ambiance"
            fill
            sizes="50vw"
            priority
            className="object-cover object-center scale-105 transition-transform duration-1000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081220]/95 via-[#0A192F]/88 to-[#0B1E38]/95" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081220] via-transparent to-[#081220]/75" />
        </div>

        {/* Top Header Badge */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#C6A052]/40 bg-[#0B1E38]/85 px-4 py-2 backdrop-blur-md shadow-lg shadow-black/20">
            <span className="flex h-2 w-2 rounded-full bg-[#C6A052] animate-pulse" />
            <span className="font-mono text-xs font-semibold tracking-widest text-[#E4C987] uppercase">
              Management Suite · Kanyakumari
            </span>
          </div>
        </div>

        {/* Central Hero Content */}
        <div className="relative z-10 my-auto py-8 max-w-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-0.5 w-12 bg-gradient-to-r from-[#C6A052] to-transparent" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C6A052]">
              Lodge Operations Portal
            </span>
          </div>

          <h2 className="font-serif text-3xl xl:text-5xl font-bold tracking-tight text-white leading-[1.18]">
            Hospitality with Warmth & Operational Excellence
          </h2>

          <p className="mt-5 text-base xl:text-lg text-slate-300/90 leading-relaxed font-light">
            Centralized operations for real-time room reservations, front-desk walk-ins, dynamic tariffs, and instant UPI payment verification.
          </p>

          {/* Feature Highlights Grid */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10">
            <div className="flex items-start gap-3.5 rounded-2xl bg-white/[0.04] p-4 border border-white/5 backdrop-blur-sm">
              <div className="rounded-xl bg-[#C6A052]/15 p-2.5 text-[#E4C987] shrink-0 ring-1 ring-[#C6A052]/30">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Front Desk & Walk-ins</h4>
                <p className="text-xs text-slate-300/70 mt-1">Instant room allocation & check-in flow</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl bg-white/[0.04] p-4 border border-white/5 backdrop-blur-sm">
              <div className="rounded-xl bg-[#C6A052]/15 p-2.5 text-[#E4C987] shrink-0 ring-1 ring-[#C6A052]/30">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Direct UPI Settlements</h4>
                <p className="text-xs text-slate-300/70 mt-1">Real-time UTR reconciliation & receipts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Location & Branding */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400/80 border-t border-white/10 pt-5 font-light">
          <span>{lodge.name}</span>
          <span>Kanyakumari, Tamil Nadu</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RIGHT COLUMN: Spacious & Elegant Sign-In Suite (50% on lg+ screens) */}
      {/* ========================================================================= */}
      <div className="relative flex-1 lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 lg:p-16 xl:p-20 z-10">
        {/* Generous Width Container */}
        <div className="relative w-full max-w-[490px]">
          {/* Subtle Ambient Halo behind the card */}
          <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-r from-[#C6A052]/15 via-[#1C4675]/25 to-[#C6A052]/15 blur-2xl -z-10 opacity-70" />

          {/* Elevated Glass Card */}
          <div className="relative rounded-3xl bg-white/[0.99] dark:bg-[#0D2138]/95 p-8 sm:p-12 shadow-2xl shadow-black/40 border border-[#C6A052]/35 backdrop-blur-xl">
            {/* Top Golden Crest Line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1.5 w-32 rounded-b-full bg-gradient-to-r from-transparent via-[#C6A052] to-transparent" />

            {/* Header: Logo, Titles, & Subtext */}
            <div className="mb-8 text-center">
              <div className="relative mx-auto mb-4 h-20 w-20 sm:h-24 sm:w-24 rounded-full p-1.5 ring-2 ring-[#C6A052] ring-offset-3 ring-offset-white dark:ring-offset-[#0D2138] shadow-xl shadow-[#C6A052]/25">
                <Image
                  src="/logo-small.png"
                  alt={lodge.name}
                  width={96}
                  height={96}
                  className="rounded-full object-cover"
                  priority
                />
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#102B50] dark:text-white">
                {lodge.name}
              </h1>

              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#C6A052]/12 px-3.5 py-1 border border-[#C6A052]/35">
                <Sparkles className="h-3.5 w-3.5 text-[#C6A052]" />
                <span className="text-xs font-bold tracking-widest text-[#9A7426] dark:text-[#E4C987] uppercase">
                  Staff & Admin Portal
                </span>
              </div>

              <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">
                Enter your authorized credentials to access operations
              </p>
            </div>


            {/* Error Alert */}
            {error ? (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200 animate-in fade-in slide-in-from-top-1"
              >
                <div className="h-2 w-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <p className="font-medium text-xs sm:text-sm">{error}</p>
              </div>
            ) : null}

            {/* Login Form */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 sm:space-y-6" suppressHydrationWarning>
              {/* Username Input */}
              <div className="space-y-2">
                <label
                  htmlFor="login-username"
                  className="block text-xs sm:text-sm font-bold tracking-wide uppercase text-slate-700 dark:text-slate-200"
                >
                  Username <span className="text-[#C6A052]">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <input
                    id="login-username"
                    type="text"
                    suppressHydrationWarning
                    autoComplete="username"
                    autoCapitalize="none"
                    placeholder="Enter your username"
                    aria-invalid={errors.username ? true : undefined}
                    className={`block w-full rounded-xl border pl-12 pr-4 min-h-[50px] sm:min-h-[52px] text-sm sm:text-base text-[#102B50] dark:text-white bg-slate-50/80 dark:bg-[#122844] focus:bg-white dark:focus:bg-[#163256] focus:outline-none focus:border-[#C6A052] focus:ring-4 focus:ring-[#C6A052]/15 transition-all shadow-sm ${
                      errors.username ? "border-rose-500 ring-rose-500/10" : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    }`}
                    {...register("username")}
                  />
                </div>
                {errors.username ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">
                    {errors.username.message}
                  </p>
                ) : null}
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs sm:text-sm font-bold tracking-wide uppercase text-slate-700 dark:text-slate-200"
                >
                  Password <span className="text-[#C6A052]">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    suppressHydrationWarning
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    aria-invalid={errors.password ? true : undefined}
                    className={`block w-full rounded-xl border pl-12 pr-12 min-h-[50px] sm:min-h-[52px] text-sm sm:text-base text-[#102B50] dark:text-white bg-slate-50/80 dark:bg-[#122844] focus:bg-white dark:focus:bg-[#163256] focus:outline-none focus:border-[#C6A052] focus:ring-4 focus:ring-[#C6A052]/15 transition-all shadow-sm ${
                      errors.password ? "border-rose-500 ring-rose-500/10" : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    }`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-[#C6A052] hover:bg-[#C6A052]/10 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                suppressHydrationWarning
                disabled={isSubmitting}
                className="group relative mt-3 w-full min-h-[52px] sm:min-h-[54px] rounded-xl bg-gradient-to-r from-[#102B50] via-[#1A406D] to-[#102B50] hover:from-[#163863] hover:to-[#1C4675] text-white font-bold text-sm sm:text-base tracking-wide shadow-xl shadow-[#102B50]/30 hover:shadow-[#C6A052]/25 border border-[#C6A052]/45 transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Verifying session...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="h-4.5 w-4.5 text-[#E4C987] transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* External Back to Guest Website Link */}
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400 hover:text-[#E4C987] transition-colors py-2 px-3 rounded-lg hover:bg-white/5"
            >
              <span>← Return to Guest Booking Website</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
