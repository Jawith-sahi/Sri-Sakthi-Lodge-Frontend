"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { env } from "@/config/environment";

function hostAllowed(src) {
  try {
    const host = new URL(src).hostname;
    const allowed = [...env.imageHosts];
    if (env.apiBaseUrl) allowed.push(new URL(env.apiBaseUrl).hostname);
    return allowed.some((h) => h === host || h === new URL(`https://${h.replace(/^https?:\/\//, "")}`).hostname);
  } catch {
    return false;
  }
}

/**
 * next/image wrapper that never crashes on an unexpected image source:
 *  - SVG placeholders, data/blob URLs and hosts that are not allow-listed are served as-is (unoptimized)
 *  - everything else is optimised by Next (AVIF/WebP, responsive sizes, lazy loading)
 *  - gracefully falls back to placeholder SVG if image URL fails or 404s
 * Always pass dimensions or `fill` (+ a relatively positioned parent) so layout never shifts.
 */
export function SmartImage({
  src,
  alt = "",
  priority = false,
  sizes,
  fallbackSrc = "/placeholders/room.svg",
  ...props
}) {
  let source = src || fallbackSrc;

  // Normalize backend /uploads/ paths to relative /uploads/ so Vercel CDN serves bundled photos directly with 0 latency
  if (typeof source === "string" && source.includes("/uploads/")) {
    const uploadIdx = source.indexOf("/uploads/");
    source = source.substring(uploadIdx);
  }

  const [currentSrc, setCurrentSrc] = useState(source);
  const [triedApi, setTriedApi] = useState(false);
  const [triedBundled, setTriedBundled] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let s = src || fallbackSrc;
    if (typeof s === "string" && s.includes("/uploads/")) {
      s = s.substring(s.indexOf("/uploads/"));
    }
    setCurrentSrc(s);
    setTriedApi(false);
    setTriedBundled(false);
    setHasError(false);
  }, [src, fallbackSrc]);

  const activeSrc = hasError ? fallbackSrc : (currentSrc || fallbackSrc);

  const isAbsolute = typeof activeSrc === "string" && /^https?:\/\//i.test(activeSrc);
  const isUpload = typeof activeSrc === "string" && activeSrc.startsWith("/uploads/");

  const unoptimized =
    activeSrc.endsWith(".svg") ||
    activeSrc.startsWith("data:") ||
    activeSrc.startsWith("blob:") ||
    isUpload ||
    (isAbsolute && !hostAllowed(activeSrc));

  const handleError = () => {
    // 1. If relative /uploads/ failed on Vercel, try fetching directly from backend API domain
    if (typeof currentSrc === "string" && currentSrc.startsWith("/uploads/") && env.apiBaseUrl && !triedApi) {
      setTriedApi(true);
      setCurrentSrc(`${env.apiBaseUrl.replace(/\/+$/, "")}${currentSrc}`);
      return;
    }

    // 2. If still failed, fall back to matching bundled room photos before showing svg placeholder
    if (!triedBundled) {
      setTriedBundled(true);
      const str = ((typeof src === "string" ? src : "") + " " + (typeof alt === "string" ? alt : "")).toLowerCase();
      if (str.includes("double") || str.includes("2 bed")) {
        setCurrentSrc("/uploads/22b98666-6742-4733-b7d2-ffee98102a37_2 bed.jpeg");
        return;
      }
      setCurrentSrc("/uploads/221e2a50-e06a-46e9-adc0-781413bd7f5d_1 bed.jpeg");
      return;
    }

    // 3. Final fallback
    if (!hasError) {
      setHasError(true);
      setCurrentSrc(fallbackSrc);
    }
  };

  return (
    <Image
      src={activeSrc}
      alt={alt}
      priority={priority}
      sizes={sizes}
      unoptimized={unoptimized}
      onError={handleError}
      {...props}
    />
  );
}
