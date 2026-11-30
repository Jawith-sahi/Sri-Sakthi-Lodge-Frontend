import "@/app/globals.css";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";
import { env } from "@/config/environment";
import { lodge } from "@/config/lodge";
import { cormorant, manrope, notoSansTamil } from "@/lib/fonts";
import { safely } from "@/lib/api/client";
import { getContent } from "@/lib/api/content.api";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyContactBar } from "@/components/layout/StickyContactBar";
import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import { NavigationProgress } from "@/components/common/NavigationProgress";
import { JsonLd } from "@/components/seo/JsonLd";
import { webSiteJsonLd, organizationJsonLd } from "@/lib/seo/jsonld";
import { CANONICAL_ORIGIN } from "@/seo/config/site.config";
import { LOCALE_LABELS } from "@/constants/locales";

// Only the namespaces used by client components are sent to the browser.
const CLIENT_NAMESPACES = [
  "nav",
  "common",
  "validation",
  "errors",
  "search",
  "rooms",
  "booking",
  "gallery",
  "reviews",
  "contact",
  "mock",
  "stickyBar",
  "attractions",
  "amenities",
  "policies",
];

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(CANONICAL_ORIGIN),
    title: { default: t("defaultTitle"), template: `%s | ${lodge.name}` },
    description: t("defaultDescription"),
    applicationName: lodge.name,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.png", sizes: "192x192", type: "image/png" },
        { url: "/logo-small.png", sizes: "192x192", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    openGraph: {
      siteName: lodge.name,
      type: "website",
      images: [
        {
          url: "/og-default.jpg",
          width: 1200,
          height: 630,
          alt: "Sri Sakthi Lodge Kanyakumari",
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@srisakthilodge",
      creator: "@srisakthilodge",
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    },
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07172c",
};

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [messages, t, content] = await Promise.all([
    getMessages(),
    getTranslations("nav"),
    safely(getContent(), {}),
  ]);
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]),
  );

  return (
    <html
      lang={LOCALE_LABELS[locale]?.htmlLang || locale}
      className={`${cormorant.variable} ${manrope.variable} ${notoSansTamil.variable} bg-[#07172c]`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh overflow-x-clip max-w-full bg-[#050b1a]" suppressHydrationWarning>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <JsonLd data={[webSiteJsonLd(locale), organizationJsonLd()]} />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-primary focus:shadow-lg"
          >
            {t("skipToContent")}
          </a>
          {/* Announcement banner hidden through comment
          <AnnouncementBanner
            announcement={content?.announcement}
            locale={locale}
          />
          */}
          <NavigationProgress />
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <StickyContactBar />
          <Toaster position="top-center" richColors closeButton />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
