// Server-side helpers that merge CMS/API content with the translated defaults.
import { getTranslations } from "next-intl/server";
import { lodge } from "@/config/lodge";
import { settle } from "@/lib/api/client";
import { getAttractions } from "@/lib/api/attractions.api";
import { getContent } from "@/lib/api/content.api";
import { pick } from "@/lib/utils/localize";

/** Attractions: Only published entries dynamically fetched from the database API. */
export async function loadAttractions(locale) {
  const { data, error } = await settle(getAttractions());
  if (data?.length) return { items: data, fromApi: true, error: null };
  return { items: [], fromApi: true, error };
}

/** FAQ: Only entries configured dynamically in the database (via Admin CMS). Zero hardcoded fallback. */
export async function loadFaq(locale, content) {
  const fromCms = (content?.faq || [])
    .map((f, i) => {
      const q = pick(f.q, locale) || (typeof f.question === "object" ? pick(f.question, locale) : f.question || "");
      const a = pick(f.a, locale) || (typeof f.answer === "object" ? pick(f.answer, locale) : f.answer || "");
      return {
        id: f.id || `faq-${i}`,
        question: q,
        answer: a,
      };
    })
    .filter((f) => f.question && f.answer);

  return fromCms;
}

export async function loadContent() {
  const { data } = await settle(getContent());
  return data || {};
}
