"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function NavigationProgressContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const progressTimerRef = useRef(null);
  const finishTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);

  const startProgress = () => {
    // Clear any pending timers
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

    setVisible(true);
    setProgress(18);

    // Incrementally simulate progress while the page loads
    progressTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          if (progressTimerRef.current) clearInterval(progressTimerRef.current);
          return 90;
        }
        const increment = Math.max(2, (90 - prev) * 0.18);
        return Math.min(90, prev + increment);
      });
    }, 100);

    // Fallback safety timeout so it never remains indefinitely
    safetyTimerRef.current = setTimeout(() => {
      stopProgress();
    }, 7000);
  };

  const stopProgress = () => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

    setProgress(100);

    // Allow 100% full bar to be visible briefly, then fade out
    finishTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 280);
  };

  // Route change completion: triggers on pathname or search parameter change
  useEffect(() => {
    if (visible) {
      stopProgress();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  // Click delegation for internal navigation links & browser history
  useEffect(() => {
    const handleClick = (e) => {
      // Don't intercept modified clicks (Cmd, Ctrl, Shift, Alt) or right/middle click
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const anchor = e.target?.closest ? e.target.closest("a") : null;
      if (!anchor || !anchor.href) return;

      const rawHref = anchor.getAttribute("href") || "";

      // Ignore hash links, tel, mailto, javascript
      if (rawHref.startsWith("#") || rawHref.startsWith("tel:") || rawHref.startsWith("mailto:") || rawHref.startsWith("javascript:")) {
        return;
      }

      // Ignore target="_blank", download, or external rel
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("rel")?.includes("external")) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Ignore external origins
      if (url.origin !== window.location.origin) return;

      // Ignore clicks to the exact same page URL with a hash
      const currentUrl = new URL(window.location.href);
      if (url.pathname === currentUrl.pathname && url.search === currentUrl.search) {
        return;
      }

      // Start progress immediately on click
      startProgress();
    };

    const handlePopState = () => {
      startProgress();
    };

    window.addEventListener("click", handleClick, { capture: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("click", handleClick, { capture: true });
      window.removeEventListener("popstate", handlePopState);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    /* Top Luxury Gold Route Progress Bar (Single ambient navigation indicator, strictly zero text) */
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-[99999] h-[3px] overflow-hidden bg-transparent"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-gradient-to-r from-[#C6A052] via-[#FFF3C4] to-[#C6A052] shadow-[0_0_16px_rgba(243,222,158,0.95),0_0_6px_rgba(198,160,82,0.9)] transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressContent />
    </Suspense>
  );
}
