import "@/app/globals.css";
import { NextIntlClientProvider } from "next-intl";
import { Toaster } from "sonner";
import { cormorant, manrope } from "@/lib/fonts";
import { NavigationProgress } from "@/components/common/NavigationProgress";
import { SITE_ICONS } from "@/seo/config/site.config";
import en from "@/messages/en.json";

// Admin is English-only, never indexed, and not under a locale prefix.
export const metadata = {
  title: { default: "Admin | Sri Sakthi Lodge", template: "%s | Admin" },
  icons: SITE_ICONS,
  robots: { index: false, follow: false, nocache: true },
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#102B50" };

export default function AdminRootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-dvh overflow-x-clip max-w-full">
        <NavigationProgress />
        {/* Shared form components read validation texts through next-intl; admin only needs the English ones. */}
        <NextIntlClientProvider locale="en" messages={{ validation: en.validation }}>
          {children}
        </NextIntlClientProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
