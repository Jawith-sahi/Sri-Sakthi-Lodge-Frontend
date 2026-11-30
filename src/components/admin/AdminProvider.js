"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { setUnauthorizedHandler } from "@/lib/api/client";
import { getCurrentUser, logout as apiLogout, refreshSession } from "@/lib/api/auth.api";
import { clearAdminHint } from "@/lib/auth/session";
import { Spinner } from "@/components/ui/Spinner";

const AdminContext = createContext(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}

// Proactively rotate token pair every 30 minutes (well before the 120-min AccessToken expires)
const PROACTIVE_REFRESH_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Guards the admin area for UX. A 401 from ANY admin API call sends the user to the login page.
 * Real protection is the backend; this only avoids showing screens that cannot work.
 */
export function AdminProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const refreshTimerRef = useRef(null);

  const toLogin = useCallback(() => {
    clearAdminHint();
    setUser(null);
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
  }, [router, pathname]);

  useEffect(() => {
    setUnauthorizedHandler(toLogin);
    return () => setUnauthorizedHandler(null);
  }, [toLogin]);

  // Load current user on mount
  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((u) => {
        if (!alive) return;
        setUser(u);
        setReady(true);
      })
      .catch((error) => {
        if (!alive) return;
        if (error.code === "unauthorized") toLogin();
        else setReady(true); // backend unreachable: let screens show their own error states
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Proactive background token refresh & tab wake-up
  useEffect(() => {
    if (!ready || !user) return;

    let lastRefresh = Date.now();

    const doRefresh = async () => {
      try {
        await refreshSession();
        lastRefresh = Date.now();
      } catch {
        // Refresh failed silently — the 401 interceptor will handle it on next request
      }
    };

    refreshTimerRef.current = setInterval(doRefresh, PROACTIVE_REFRESH_MS);

    // Tab wake-up / focus: when user returns after device sleep or tab switch (>15 mins)
    const handleWakeup = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        if (Date.now() - lastRefresh > 15 * 60 * 1000) {
          doRefresh();
        }
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleWakeup);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleWakeup);
    }

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleWakeup);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleWakeup);
      }
    };
  }, [ready, user]);

  const logout = useCallback(async () => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    try {
      await apiLogout();
    } finally {
      clearAdminHint();
      router.replace("/admin/login");
    }
  }, [router]);

  // All authenticated admin users have full access to all modules (role concept removed)
  const value = useMemo(() => ({ user, isOwner: true, logout }), [user, logout]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface" role="status">
        <Spinner className="h-8 w-8 text-primary" label="Loading" />
      </div>
    );
  }
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
