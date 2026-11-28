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
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let s = src || fallbackSrc;
    if (typeof s === "string" && s.includes("/uploads/")) {
      s = s.substring(s.indexOf("/uploads/"));
    }
    setCurrentSrc(s);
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

  return (
    <Image
      src={activeSrc}
      alt={alt}
      priority={priority}
      sizes={sizes}
      unoptimized={unoptimized}
      onError={() => {
        if (!hasError) {
          setHasError(true);
          setCurrentSrc(fallbackSrc);
        }
      }}
      {...props}
    />
  );
}
