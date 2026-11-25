"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgePercent,
  BarChart3,
  BedDouble,
  CalendarCheck,
  ChevronDown,
  FileText,
  Images,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Settings,
  Smartphone,
  Star,
  Users,
  X,
} from "lucide-react";
import { Drawer } from "@/components/ui/Modal";
import { useAdmin } from "@/components/admin/AdminProvider";
import { ADMIN_NAV } from "@/constants/nav";
import { lodge } from "@/config/lodge";
import { cn } from "@/lib/utils/cn";

const ICONS = {
  LayoutDashboard,
  CalendarCheck,
  Smartphone,
  BedDouble,
  IndianRupee,
  Users,
  MessageSquare,
  BadgePercent,
  Images,
  Star,
  MapPin,
  FileText,
  BarChart3,
  Settings,
};

function NavList({ onNavigate }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1.5 p-3">
      {ADMIN_NAV.map((item) => {
        const Icon = ICONS[item.icon] || FileText;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.label || item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex min-h-11 items-center gap-3.5 rounded-2xl px-4 text-sm font-semibold transition-all duration-150",
                active
                  ? "bg-gradient-to-r from-[#C6A052] to-[#E4C987] text-[#102B50] font-bold shadow-md shadow-[#C6A052]/20"
                  : "text-slate-200/90 hover:bg-[#1C4675]/50 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 shrink-0 transition-colors",
                  active ? "text-[#102B50]" : "text-slate-400 group-hover:text-[#E4C987]"
                )}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand() {
  return (
    <Link
      href="/admin/dashboard"
      className="flex items-center gap-3 px-5 py-5 border-b border-[#1C4675]/60 text-white"
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 p-0.5 ring-2 ring-[#C6A052]/50 shadow-md">
        <Image src="/logo-small.png" alt="" width={36} height={36} className="rounded-full object-cover" />
      </div>
      <div className="leading-tight">
        <span className="block font-serif text-base font-bold tracking-wide text-white">{lodge.name}</span>
        <span className="block text-[0.65rem] font-bold tracking-widest text-[#E4C987] uppercase">Admin Panel</span>
      </div>
    </Link>
  );
}

export function AdminShell({ children }) {
  const { user, logout } = useAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();

  const current = ADMIN_NAV.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));

  // Automatically strip IDs and query strings on admin edit/detail pages so IDs are never exposed in the URL bar
  useEffect(() => {
    if (typeof window !== "undefined") {
      const bookingMatch = pathname?.match(/^\/admin\/bookings\/(\d+)$/);
      if (bookingMatch) {
        sessionStorage.setItem("admin_booking_id", bookingMatch[1]);
        window.history.replaceState({}, "", "/admin/bookings/edit");
      }
      const roomMatch = pathname?.match(/^\/admin\/rooms\/([^\/]+)\/edit$/);
      if (roomMatch && roomMatch[1] !== "edit" && roomMatch[1] !== "new") {
        sessionStorage.setItem("admin_edit_room_key", roomMatch[1]);
        window.history.replaceState({}, "", "/admin/rooms/edit");
      }
      if (pathname && (pathname.includes("/edit") || pathname.endsWith("/edit") || pathname.includes("/detail")) && window.location.search) {
        window.history.replaceState({}, "", pathname);
      }
    }
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-surface font-sans">
      {/* Desktop sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-64 overflow-y-auto bg-[#102B50] lg:block shadow-xl border-r border-[#1C4675]/40"
        aria-label="Admin navigation"
      >
        <Brand />
        <nav className="py-2">
          <NavList />
        </nav>
      </aside>

      {/* Mobile drawer */}
      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        hideHeader
        side="left"
        className="bg-[#102B50] text-white border-r border-[#1C4675]/40"
      >
        <div className="flex items-center justify-between border-b border-[#1C4675]/60 pr-4">
          <Brand />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C6A052]/40 bg-[#163863] text-[#E4C987] hover:bg-[#C6A052] hover:text-[#102B50] hover:border-[#F3DE9E] transition-all"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Admin navigation" className="py-2 overflow-y-auto max-h-[calc(100dvh-5rem)]">
          <NavList onNavigate={() => setMenuOpen(false)} />
        </nav>
      </Drawer>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2.5 sm:gap-3 border-b border-[#D0DEEC] bg-[#F2F6FB]/95 px-3.5 sm:px-5 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl text-primary hover:bg-[#C6A052]/10 lg:hidden"
            >
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="text-sm text-muted min-w-0">
              <ol className="flex items-center gap-1.5 sm:gap-2">
                <li className="font-semibold text-muted shrink-0">Admin</li>
                {current ? (
                  <>
                    <li aria-hidden="true" className="text-muted/60 shrink-0">/</li>
                    <li className="font-bold text-primary-950 truncate max-w-[130px] sm:max-w-none" aria-current="page">
                      {current.label}
                    </li>
                  </>
                ) : null}
              </ol>
            </nav>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-[#D0DEEC] bg-white px-3.5 py-1.5 text-sm font-medium text-primary-900 hover:border-[#C6A052]/40 hover:shadow-xs transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-900 text-xs font-bold text-[#E4C987]">
                {(user?.name || "A")[0].toUpperCase()}
              </div>
              <span className="hidden sm:inline font-semibold">{user?.name || "Account"}</span>
              {user?.role ? (
                <span className="rounded-full bg-accent-50 border border-accent-300/30 px-2 py-0.5 text-xs font-semibold capitalize text-accent-700">
                  {user.role}
                </span>
              ) : null}
              <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
            </button>
            {profileOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 rounded-2xl border border-line bg-white py-1.5 shadow-pop animate-in fade-in zoom-in-95 duration-100"
              >
                <div className="border-b border-line px-4 py-2 mb-1">
                  <p className="text-xs font-semibold text-muted">Signed in as</p>
                  <p className="text-sm font-bold text-primary-900 truncate">{user?.name || "Admin"}</p>
                </div>
                <Link
                  role="menuitem"
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex min-h-10 items-center gap-2.5 px-4 text-sm text-ink hover:bg-surface transition-colors"
                >
                  <Settings className="h-4 w-4 text-muted" aria-hidden="true" /> Settings
                </Link>
                <Link
                  role="menuitem"
                  href="/en"
                  target="_blank"
                  className="flex min-h-10 items-center gap-2.5 px-4 text-sm text-ink hover:bg-surface transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-muted" aria-hidden="true" /> View website
                </Link>
                <div className="border-t border-line my-1" />
                <button
                  role="menuitem"
                  type="button"
                  onClick={logout}
                  className="flex min-h-10 w-full items-center gap-2.5 px-4 text-left text-sm font-medium text-danger-600 hover:bg-danger-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                </button>
              </div>
            ) : null}
          </div>
        </header>


        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl p-3.5 sm:p-6 lg:p-8 outline-none bg-[#EAF0F8] min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
