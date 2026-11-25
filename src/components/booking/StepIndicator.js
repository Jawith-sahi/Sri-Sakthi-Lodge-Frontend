"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STEPS = ["search", "availability", "guest", "summary", "payment", "confirmation"];

export function StepIndicator({ current }) {
  const t = useTranslations("booking");
  const index = Math.max(0, STEPS.indexOf(current));

  return (
    <nav aria-label={t("heading")} className="mb-10">
      <div className="mb-3 flex items-center justify-between sm:hidden">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent-700">
          Step {index + 1} of {STEPS.length}
        </span>
        <span className="font-serif text-sm font-bold text-primary-900">{t(`steps.${current}`)}</span>
      </div>
      <ol className="hidden items-center gap-2 sm:flex">
        {STEPS.map((step, i) => {
          const done = i < index;
          const active = i === index;
          return (
            <li key={step} className="flex flex-1 items-center gap-2.5" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-200",
                  done && "bg-accent-500 text-primary-950 shadow-gold-sm",
                  active && "bg-[#102B50] text-[#E4C987] ring-2 ring-[#C6A052] shadow-sm",
                  !done && !active && "bg-surface border border-line text-muted/80"
                )}
              >
                {done ? <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" /> : i + 1}
              </span>
              <span
                className={cn(
                  "truncate text-xs uppercase tracking-wider",
                  active ? "font-bold text-primary-950" : done ? "font-semibold text-accent-800" : "font-medium text-muted/70"
                )}
              >
                {t(`steps.${step}`)}
              </span>
              {i < STEPS.length - 1 ? (
                <span
                  className={cn(
                    "h-0.5 flex-1 rounded-full transition-colors",
                    done ? "bg-accent-400" : "bg-line"
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
      <div className="h-1.5 overflow-hidden rounded-full bg-line sm:hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gold-gradient transition-all duration-300"
          style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
        />
      </div>
    </nav>
  );
}
