import localFont from "next/font/local";
import { Cormorant_Garamond, Manrope } from "next/font/google";

export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

// Self-hosted variable fonts (installed from @fontsource-variable) loaded through next/font,
// so builds never depend on reaching Google Fonts and there is no layout shift.
export const notoSansTamil = localFont({
  src: "../../node_modules/@fontsource-variable/noto-sans-tamil/files/noto-sans-tamil-tamil-wght-normal.woff2",
  variable: "--font-tamil",
  display: "swap",
  weight: "100 900",
});
