import { Megaphone } from "lucide-react";
import { pick } from "@/lib/utils/localize";

/** Optional site-wide notice edited in Admin > Content. Rendered as plain text (never HTML). */
export function AnnouncementBanner({ announcement, locale }) {
  if (!announcement?.active) return null;
  const text = pick(announcement.text, locale);
  if (!text) return null;
  return (
    <div role="status" className="bg-gradient-to-r from-[#C6A052]/15 via-[#E4C987]/20 to-[#C6A052]/15 text-[#102B50] border-b border-[#C6A052]/20 print:hidden">
      <p className="container-page flex items-center justify-center gap-2 py-2 text-sm font-medium tracking-wide">
        <Megaphone className="h-4 w-4 shrink-0 text-[#C6A052]" aria-hidden="true" />
        <span>{text}</span>
      </p>
    </div>
  );
}
