"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { DateRangeFields } from "@/components/ui/DateRange";
import { lodge } from "@/config/lodge";
import { searchSchema } from "@/lib/schemas";
import { addDaysISO, todayIST } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * Search form used by the home hero and the room page. It only collects dates + guests and hands over to /booking:
 * availability and prices are always fetched live from the backend there.
 * Supports standard card form, compact mode, or "horizontal" luxury hero console.
 */
export function AvailabilityForm({
  roomSlug,
  category = "",
  compact = false,
  variant = "standard",
  className,
  onSearch,
  initialValues,
}) {
  const t = useTranslations("search");
  const router = useRouter();
  const [today, setToday] = useState("");
  const [navigating, setNavigating] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(searchSchema),
    defaultValues: { checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1, category },
  });

  // "Today" is computed in the browser (IST) so statically cached pages never carry a stale date.
  useEffect(() => {
    const now = todayIST();
    setToday(now);
    reset({
      checkIn: now,
      checkOut: addDaysISO(now, 1),
      adults: 2,
      children: 0,
      rooms: 1,
      category,
      ...(initialValues || {}),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset, category]);

  const onSubmit = async (values) => {
    setNavigating(true);
    try {
      if (onSearch) {
        await onSearch(values);
        return;
      }
      const params = new URLSearchParams({
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        adults: String(values.adults || 2),
        children: String(values.children || 0),
        rooms: String(values.rooms || 1),
      });
      if (values.category) params.set("category", values.category);
      if (roomSlug) params.set("room", roomSlug);
      router.push(`/booking?${params.toString()}`);
    } finally {
      setTimeout(() => setNavigating(false), 2000);
    }
  };

  if (variant === "horizontal") {
    return (
      <form
        suppressHydrationWarning
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className={cn(
          "grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 items-end bg-white dark:bg-[#0E2442] p-3.5 sm:p-5 rounded-2xl shadow-[0_16px_40px_rgba(16,43,80,0.18)] border border-[#C6A052]/30",
          className
        )}
        aria-label={t("title")}
      >
        <div className="w-full lg:col-span-5">
          <DateRangeFields
            register={register}
            watch={watch}
            setValue={setValue}
            errors={errors}
            minFrom={today}
            className="grid grid-cols-2 gap-2 sm:gap-3"
            labels={{ from: t("checkIn"), to: t("checkOut") }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full lg:contents">
          <div className="lg:col-span-2">
            <Select name="adults" label={t("adults")} error={errors.adults?.message} {...register("adults")}>
              {range(1, lodge.limits.maxAdults).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Adult" : "Adults"}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:col-span-2">
            <Select name="children" label={t("children")} error={errors.children?.message} {...register("children")}>
              {range(0, lodge.limits.maxChildren).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Child" : "Children"}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="w-full lg:col-span-3 flex flex-col justify-end pt-1 lg:pt-0">
          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            loading={isSubmitting || navigating}
            className="group relative h-11 w-full select-none overflow-hidden rounded-xl bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-sans font-black uppercase tracking-wider text-[#102B50] shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)] active:translate-y-0 active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap leading-none shrink-0"
          >
            <Search className="h-4 w-4 shrink-0 stroke-[2.75] text-[#102B50] transition-all duration-300 ease-out group-hover:scale-110 group-hover:text-[#061426]" aria-hidden="true" />
            <span className="relative font-sans font-black uppercase tracking-wider drop-shadow-xs whitespace-nowrap leading-none">
              {t("submit") || "Check Availability"}
            </span>
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form
      suppressHydrationWarning
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={cn("space-y-4", className)}
      aria-label={t("title")}
    >
      <DateRangeFields
        register={register}
        watch={watch}
        setValue={setValue}
        errors={errors}
        minFrom={today}
        className="grid grid-cols-2 gap-2 sm:gap-4"
        labels={{ from: t("checkIn"), to: t("checkOut") }}
      />
      <div className={cn("grid gap-4", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3")}>
        <Select name="adults" label={t("adults")} error={errors.adults?.message} {...register("adults")}>
          {range(1, lodge.limits.maxAdults).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
        <Select name="children" label={t("children")} error={errors.children?.message} {...register("children")}>
          {range(0, lodge.limits.maxChildren).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
        {!compact ? (
          <Select name="rooms" label={t("rooms")} error={errors.rooms?.message} wrapperClassName="col-span-2 sm:col-span-1" {...register("rooms")}>
            {range(1, lodge.limits.maxRooms).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        ) : null}
      </div>
      <Button
        type="submit"
        variant="accent"
        size="lg"
        fullWidth
        loading={isSubmitting || navigating}
        className="group relative select-none overflow-hidden rounded-xl bg-gradient-to-r from-[#C6A052] via-[#F3DE9E] to-[#C6A052] px-4 py-3 text-xs sm:text-[13px] font-sans font-black uppercase tracking-wider text-[#102B50] shadow-[0_4px_14px_rgba(198,160,82,0.35)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:from-[#E2B755] hover:via-[#FFFFFF] hover:to-[#E2B755] hover:text-[#061426] hover:shadow-[0_0_35px_rgba(255,235,160,0.95),0_0_15px_rgba(198,160,82,0.8),0_8px_25px_rgba(16,43,80,0.4)] active:translate-y-0 active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap leading-none"
      >
        <Search className="h-4.5 w-4.5 shrink-0 stroke-[2.75] text-[#102B50] transition-all duration-300 ease-out group-hover:scale-110 group-hover:text-[#061426]" aria-hidden="true" />
        <span className="relative font-sans font-black uppercase tracking-wider drop-shadow-xs whitespace-nowrap leading-none">
          {t("submit") || "Check Availability"}
        </span>
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
      </Button>
    </form>
  );
}
