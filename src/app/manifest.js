import { lodge } from "@/config/lodge";

/**
 * Web App Manifest for Android Chrome, Edge, Bing, and PWA icon discovery.
 */
export default function manifest() {
  return {
    name: `${lodge.name} – Kanyakumari`,
    short_name: lodge.name,
    description:
      "Clean, comfortable & affordable A/C and non-A/C rooms in the heart of Kanyakumari.",
    start_url: "/en",
    display: "standalone",
    background_color: "#07172c",
    theme_color: "#102B50",
    icons: [
      {
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
}
