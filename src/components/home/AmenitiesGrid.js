import { getLocale, getTranslations } from "next-intl/server";
import { Car, Check, Coffee, Snowflake, Wifi } from "lucide-react";
import { lodge } from "@/config/lodge";
import { pick } from "@/lib/utils/localize";

const ICONS = { Wifi, Car, Coffee, Snowflake };

/** Facilities with luxury card styling, gold icon badges, and smooth hover micro-interactions. */
export async function AmenitiesGrid({ cmsAmenities, cmsFacilities }) {
  const t = await getTranslations("amenities");
  const locale = await getLocale();

  let items = [];

  if (cmsFacilities && typeof cmsFacilities === "object") {
    const list = [];
    if (cmsFacilities.wifi?.active !== false) {
      list.push({
        id: "wifi",
        title: pick(cmsFacilities.wifi?.title, locale) || t("wifi"),
        description: pick(cmsFacilities.wifi?.description, locale) || t("wifiDesc"),
        Icon: Wifi,
      });
    }
    if (cmsFacilities.parking?.active !== false) {
      list.push({
        id: "parking",
        title: pick(cmsFacilities.parking?.title, locale) || t("parking"),
        description: pick(cmsFacilities.parking?.description, locale) || t("parkingDesc"),
        Icon: Car,
      });
    }
    if (cmsFacilities.breakfast?.active !== false) {
      list.push({
        id: "breakfast",
        title: pick(cmsFacilities.breakfast?.title, locale) || t("breakfast"),
        description: pick(cmsFacilities.breakfast?.description, locale) || t("breakfastDesc"),
        Icon: Coffee,
      });
    }
    if (Array.isArray(cmsFacilities.custom)) {
      cmsFacilities.custom.forEach((c, i) => {
        if (c.active !== false && (c.title?.en || c.title?.ta)) {
          list.push({
            id: `custom-${i}`,
            title: pick(c.title, locale) || c.title?.en || "",
            description: pick(c.description, locale) || c.description?.en || "",
            Icon: ICONS[c.icon] || Check,
          });
        }
      });
    }
    items = list.filter((a) => a.title);
  } else if (Array.isArray(cmsAmenities) && cmsAmenities.length > 0) {
    items = cmsAmenities
      .filter((a) => a.active !== false)
      .map((a, i) => ({
        id: a.key || `cms-${i}`,
        title: pick(a.label, locale) || (a.key && t.has(a.key) ? t(a.key) : a.title || ""),
        description: pick(a.description, locale) || (a.key && t.has(`${a.key}Desc`) ? t(`${a.key}Desc`) : a.desc || ""),
        Icon: ICONS[a.icon] || (a.icon === "Coffee" ? Coffee : a.icon === "Wifi" ? Wifi : a.icon === "Car" ? Car : Check),
      }))
      .filter((a) => a.title);
  } else {
    items = lodge.amenities.map((a) => ({
      id: a.key,
      title: t(a.key),
      description: t.has(`${a.key}Desc`) ? t(`${a.key}Desc`) : "",
      Icon: ICONS[a.icon] || Check,
    }));
  }

  if (!items.length) return null;

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ id, title, description, Icon }) => (
        <li
          key={id}
          className="group flex gap-4.5 rounded-2xl border border-line/80 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-400/50 hover:shadow-[0_16px_32px_rgba(7,26,59,0.08)]"
        >
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent-300/40 bg-accent-50/80 text-accent-700 shadow-sm transition-colors duration-300 group-hover:bg-gradient-to-tr group-hover:from-accent-600 group-hover:to-accent-400 group-hover:text-white group-hover:border-transparent">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-serif text-lg font-bold text-primary-950 transition-colors group-hover:text-primary-800">
              {title}
            </h3>
            {description ? (
              <p className="mt-1 text-sm text-muted/90 font-light leading-relaxed">
                {description}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
