import { NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { ADMIN_HINT_COOKIE } from "@/constants/auth";
import { CANONICAL_HOST, CANONICAL_ORIGIN } from "@/seo/config/site.config";

// Next.js 16 "proxy" (formerly middleware).
//  - Edge URL standardization: canonical apex domain, lowercase paths, trailing slash removal.
//  - Duplicate content mitigation: permanent 308 redirects.
//  - Public pages: locale negotiation / prefixing via next-intl.
//  - /admin/*: UX-only gate + strict noindex headers.

const handleIntl = createIntlMiddleware(routing);

export default function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host") || "";

  // 1. Production Canonical Domain Enforcement (308 Permanent Redirect)
  // Only redirect if custom domain is in use and user requested www
  if (
    process.env.NODE_ENV === "production" &&
    host &&
    host !== "localhost" &&
    !host.includes("localhost:") &&
    !host.endsWith(".vercel.app") &&
    CANONICAL_HOST &&
    !CANONICAL_HOST.endsWith(".vercel.app") &&
    host === `www.${CANONICAL_HOST}`
  ) {
    const canonicalRedirectUrl = `${CANONICAL_ORIGIN}${pathname}${search}`;
    return NextResponse.redirect(new URL(canonicalRedirectUrl), { status: 308 });
  }

  // 2. Trailing Slash Normalization: remove trailing slash (except root '/')
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const cleanUrl = new URL(request.url);
    cleanUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(cleanUrl, { status: 308 });
  }

  // 3. Uppercase to Lowercase Path Normalization
  if (/[A-Z]/.test(pathname) && !pathname.startsWith("/api") && !pathname.startsWith("/admin")) {
    const cleanUrl = new URL(request.url);
    cleanUrl.pathname = pathname.toLowerCase();
    return NextResponse.redirect(cleanUrl, { status: 308 });
  }

  // 4. Duplicate Content Route Redirection: /offers -> /rooms
  if (pathname.endsWith("/offers") || pathname === "/offers") {
    const targetPath = pathname.replace(/\/offers$/, "/rooms");
    const cleanUrl = new URL(request.url);
    cleanUrl.pathname = targetPath;
    return NextResponse.redirect(cleanUrl, { status: 308 });
  }

  // 4b. Strip accidental locale prefix from admin routes (e.g. /en/admin/login -> /admin/login)
  const localizedAdminMatch = pathname.match(/^\/(en|ta)(\/admin(?:\/.*)?)$/i);
  if (localizedAdminMatch) {
    const cleanUrl = new URL(request.url);
    cleanUrl.pathname = localizedAdminMatch[2];
    return NextResponse.redirect(cleanUrl, { status: 308 });
  }

  // 5. Admin Routes: UX gate + strict robots tag
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    const hasHint = Boolean(request.cookies.get(ADMIN_HINT_COOKIE)?.value);

    let response;
    if (pathname === "/admin") {
      response = NextResponse.redirect(new URL(hasHint ? "/admin/dashboard" : "/admin/login", request.url));
    } else if (!isLogin && !hasHint) {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("next", pathname);
      response = NextResponse.redirect(url);
    } else {
      response = NextResponse.next();
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  // 6. Public Pages: next-intl locale negotiation + SEO security headers
  const response = handleIntl(request);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-DNS-Prefetch-Control", "on");
  return response;
}

export const config = {
  // Everything except API routes, Next internals and static files with an extension (sitemap.xml, robots.txt, images…)
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
