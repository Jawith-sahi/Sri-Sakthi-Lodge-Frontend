"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Users, Sparkles, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

/** One available room category in the results list. Allows selecting physical room numbers. */
export function RoomOption({ option, nights, onSelect, highlighted, initialRoomsCount = 1 }) {
  const t = useTranslations("booking.availability");
  const tc = useTranslations("common");
  const locale = useLocale();

  const name = pick(option.name, locale);
  const soldOut = !(Number(option.availableCount) > 0);
  const hasPrice = Number.isFinite(Number(option.ratePerNight)) && Number(option.ratePerNight) > 0;

  const allRoomNumbers = Array.from(
    new Set([
      ...(Array.isArray(option.allRoomNumbers) ? option.allRoomNumbers : []),
      ...(Array.isArray(option.availableRoomNumbers) ? option.availableRoomNumbers : []),
      ...(Array.isArray(option.bookedRoomNumbers) ? option.bookedRoomNumbers : []),
      ...(Array.isArray(option.blockedRoomNumbers) ? option.blockedRoomNumbers : []),
    ].map((s) => String(s).trim()))
  ).filter(Boolean).sort((a, b) => Number(a) - Number(b));

  const availableSet = new Set((option.availableRoomNumbers || []).map((s) => String(s).trim()));
  const bookedSet = new Set((option.bookedRoomNumbers || []).map((s) => String(s).trim()));
  const blockedSet = new Set((option.blockedRoomNumbers || []).map((s) => String(s).trim()));

  // Initialize selected rooms with available rooms up to initialRoomsCount
  const [selectedRooms, setSelectedRooms] = useState(() => {
    const avail = (option.availableRoomNumbers || []).map((s) => String(s).trim());
    if (avail.length > 0) {
      const take = Math.min(Math.max(1, Number(initialRoomsCount) || 1), avail.length);
      return avail.slice(0, take);
    }
    return [];
  });

  useEffect(() => {
    const avail = (option.availableRoomNumbers || []).map((s) => String(s).trim());
    if (avail.length > 0) {
      setSelectedRooms((prev) => {
        const stillValid = prev.filter((r) => avail.includes(String(r).trim()));
        if (stillValid.length > 0) return stillValid;
        const take = Math.min(Math.max(1, Number(initialRoomsCount) || 1), avail.length);
        return avail.slice(0, take);
      });
    } else {
      setSelectedRooms([]);
    }
  }, [option.availableRoomNumbers, initialRoomsCount]);

  const toggleRoom = (roomNum) => {
    const s = String(roomNum).trim();
    if (!availableSet.has(s)) return;
    setSelectedRooms((prev) => {
      if (prev.includes(s)) {
        return prev.filter((r) => r !== s);
      } else {
        return [...prev, s];
      }
    });
  };

  const count = selectedRooms.length;
  const ratePerNight = Number(option.ratePerNight || 0);
  const baseTotal = ratePerNight * nights * count;
  const taxRate = Number(option.taxPercent || 0);
  const taxAmount = taxRate > 0 ? Math.round(baseTotal * (taxRate / 100)) : 0;
  const dynamicTotal = baseTotal + taxAmount;
  const rawPct = option.advancePercent ?? option.advancePercentage;
  const pct = rawPct != null && !isNaN(Number(rawPct)) ? Number(rawPct) : 50;
  const dynamicAdvance = (pct <= 0 || pct >= 100) ? dynamicTotal : Math.round(dynamicTotal * (pct / 100));

  const handleSelect = () => {
    if (selectedRooms.length === 0) return;
    onSelect({
      ...option,
      selectedRoomNumbers: selectedRooms,
      roomNumber: selectedRooms.join(", "),
      rooms: selectedRooms.length,
      totalAmount: dynamicTotal,
      totalPrice: dynamicTotal,
      advanceAmount: dynamicAdvance,
      taxes: taxRate > 0 ? [{ label: `GST (${taxRate}%)`, amount: taxAmount }] : [],
    });
  };

  return (
    <li
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition-all duration-300 hover:border-accent-400/60 hover:shadow-[0_16px_36px_rgba(16,43,80,0.1)] ${
        highlighted ? "border-accent-500 ring-2 ring-accent-300/40 shadow-gold-sm" : "border-line"
      }`}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="relative aspect-[16/10] overflow-hidden bg-primary-950 sm:aspect-auto sm:w-64 sm:shrink-0">
          <SmartImage
            src={option.images?.[0]?.url || "/placeholders/room.svg"}
            alt=""
            fill
            sizes="(min-width: 640px) 256px, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent sm:hidden" />
        </div>

        <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-xl font-bold text-primary-950">{name}</h3>
              <StatusBadge tone={option.isAc ? "blue" : "gray"}>{option.isAc ? tc("ac") : tc("nonAc")}</StatusBadge>
              {highlighted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-100 text-accent-900 text-[11px] font-bold px-2.5 py-0.5 border border-accent-300 shadow-xs">
                  ★ {locale === "ta" ? "தேர்ந்தெடுக்கப்பட்ட அறை" : "Selected Room"}
                </span>
              ) : null}
            </div>
            {option.maxOccupancy ? (
              <p className="inline-flex items-center gap-1.5 text-xs text-muted font-medium">
                <Users className="h-4 w-4 text-accent-600" aria-hidden="true" />
                {tc("upTo", { count: Number(option.maxOccupancy) })}
              </p>
            ) : null}
            {!soldOut && Number(option.availableCount) <= 3 ? (
              <p className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                <Sparkles className="h-3 w-3" />
                {t("onlyLeft", { count: Number(option.availableCount) })}
              </p>
            ) : null}
            {option.fitsGuests === false && !soldOut ? (
              <p className="text-xs font-semibold text-warning-700">{t("doesNotFit")}</p>
            ) : null}
          </div>

          <div className="border-t border-line/60 pt-3 sm:border-0 sm:pt-0 sm:text-right sm:min-w-[180px]">
            {soldOut ? (
              <p className="font-semibold text-danger-600">{t("soldOut")}</p>
            ) : (
              <>
                {hasPrice ? (
                  <>
                    <p className="text-xs text-muted font-light">{t("perNight", { amount: formatINR(option.ratePerNight, locale) })}</p>
                    {count > 0 ? (
                      <div className="mt-1">
                        <p className="text-xs text-muted">
                          {t("totalFor", { nights: tc("nights", { count: nights }) })} ({tc("roomsCount", { count })})
                        </p>
                        <p className="font-serif text-2xl font-bold text-primary-900">{formatINR(dynamicTotal, locale)}</p>
                        {dynamicAdvance > 0 && dynamicAdvance < dynamicTotal ? (
                          <p className="text-xs font-medium text-accent-700 mt-0.5">
                            Advance: {formatINR(dynamicAdvance, locale)}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-amber-700 font-medium">Select room to calculate total</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm font-medium text-accent-700">{tc("contactForRates")}</p>
                )}

                {allRoomNumbers.length === 0 ? (
                  <Button
                    variant="accent"
                    className="mt-3.5 w-full sm:w-auto font-semibold shadow-gold-sm px-6 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={count === 0}
                    onClick={handleSelect}
                  >
                    {t("select")}
                  </Button>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Room Number Selection Section */}
      {!soldOut && allRoomNumbers.length > 0 ? (
        <div className="border-t border-line/70 bg-surface/50 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-primary-900">
                {t("selectRoomNumbers")}
              </span>
              <span className="text-xs font-bold text-danger-600" title="Selection is mandatory">*</span>
              <span className="text-xs text-muted font-light">({t("roomNumbersRequired")})</span>
            </div>
            {count > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <Check className="h-3 w-3" />
                {t("selectedRooms", { count })}: {selectedRooms.join(", ")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-danger-700 bg-danger-50 px-2.5 py-0.5 rounded-full border border-danger-200">
                <AlertCircle className="h-3 w-3" />
                {t("roomNumbersRequired")}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {allRoomNumbers.map((roomNum) => {
              const numStr = String(roomNum).trim();
              const isAvailable = availableSet.has(numStr);
              const isSelected = selectedRooms.includes(numStr);

              if (!isAvailable) {
                const isBlocked = blockedSet.has(numStr);
                const isBooked = bookedSet.has(numStr) || !isBlocked;
                const statusLabel = isBooked && !isBlocked
                  ? (t("booked") || "Booked")
                  : (t("unavailable") || "Unavailable");

                return (
                  <span
                    key={numStr}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed select-none line-through"
                    title={
                      isBooked && !isBlocked
                        ? "Room already booked for these dates"
                        : "Room unavailable for these dates"
                    }
                  >
                    {numStr} ({statusLabel})
                  </span>
                );
              }

              return (
                <button
                  key={numStr}
                  type="button"
                  onClick={() => toggleRoom(numStr)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border cursor-pointer ${
                    isSelected
                      ? "bg-accent-600 text-white border-accent-600 shadow-sm ring-2 ring-accent-300"
                      : "bg-white hover:bg-accent-50 text-primary-950 border-line hover:border-accent-400"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSelected ? "bg-white ring-1 ring-white" : "bg-emerald-500"
                    }`}
                  />
                  Room {numStr}
                  {isSelected ? <Check className="h-3 w-3 ml-0.5" /> : null}
                </button>
              );
            })}
          </div>

          {/* Single "Select this room" button placed directly below the room numbers */}
          <div className="mt-4 pt-3 border-t border-line/60 flex flex-col sm:flex-row sm:items-center sm:justify-end">
            <Button
              variant="accent"
              className="w-full sm:w-auto font-semibold shadow-gold-sm py-2.5 px-8 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={count === 0}
              onClick={handleSelect}
            >
              {t("select")}
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  );
}
