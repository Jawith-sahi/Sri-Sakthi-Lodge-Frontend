"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckSquare,
  Square,
  Trash2,
  AlertCircle,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/States";
import { addBlockedDate, listBlockedDates, removeBlockedDate } from "@/lib/api/rooms.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { addDaysISO, formatDate, todayIST } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/**
 * Enhanced Blocked Dates & Maintenance Management
 * Allows lodge administrators to block physical room numbers individually or in batches
 * across different custom dates with real-time feedback and intuitive room number selection.
 */
export function BlockedDates({
  roomId,
  roomNumbers = [],
  pendingItems = [],
  onAddPending,
  onRemovePending,
}) {
  const [items, setItems] = useState(roomId ? null : pendingItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");

  // Room number selection state (room number basis)
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [blockAllUnits, setBlockAllUnits] = useState(false);

  // Date and reason fields
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active filter tab for the blocked dates list
  const [filterRoom, setFilterRoom] = useState("ALL");

  const isPending = !roomId;

  // Sanitize and deduplicate physical room numbers
  const uniqueRoomNumbers = Array.from(
    new Set((roomNumbers || []).map((num) => (num != null ? String(num).trim() : "")).filter(Boolean))
  );

  const load = useCallback(async () => {
    if (!roomId) return;
    try {
      setLoading(true);
      const data = await listBlockedDates(roomId);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(getAdminErrorMessage(e));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    setToday(todayIST());
    if (roomId) {
      load();
    }
  }, [roomId, load]);

  // Keep pendingItems synchronized when in creation mode
  useEffect(() => {
    if (isPending) {
      setItems(pendingItems);
    }
  }, [isPending, pendingItems]);

  // Toggle single room number
  const toggleRoomNumber = (num) => {
    setBlockAllUnits(false);
    setSelectedRooms((prev) =>
      prev.includes(num) ? prev.filter((r) => r !== num) : [...prev, num]
    );
    if (error) setError("");
  };

  // Select all individual room numbers
  const handleSelectAllRooms = () => {
    setBlockAllUnits(false);
    setSelectedRooms([...uniqueRoomNumbers]);
    if (error) setError("");
  };

  // Clear room number selection
  const handleClearSelection = () => {
    setBlockAllUnits(false);
    setSelectedRooms([]);
  };

  // Toggle blocking all units of this category
  const handleToggleBlockAllUnits = () => {
    setBlockAllUnits((prev) => {
      const next = !prev;
      if (next) setSelectedRooms([]);
      return next;
    });
    if (error) setError("");
  };

  // Handle From date change with auto-syncing To date (To date must be at least 1 day after From date)
  const handleFromChange = (e) => {
    const val = e.target.value;
    setFrom(val);
    if (val) {
      const minTo = addDaysISO(val, 1);
      if (!to || to <= val) {
        setTo(minTo);
      }
    }
    if (error) setError("");
  };

  // Handle To date change (must be at least 1 day after From date)
  const handleToChange = (e) => {
    const val = e.target.value;
    setTo(val);
    if (val && from && val <= from) {
      setError("To date must be at least 1 day after From date (From and To cannot be the same date).");
    } else if (error) {
      setError("");
    }
  };

  // Submit blocking
  const handleBlock = async (e) => {
    if (e) e.preventDefault();
    setError("");

    // Validations
    if (!blockAllUnits && selectedRooms.length === 0) {
      setError("Please select at least one room number to block.");
      return;
    }
    if (!from) {
      setError("Please select a From date.");
      return;
    }
    if (!to) {
      setError("Please select a To date.");
      return;
    }
    if (to <= from) {
      setError("To date must be at least 1 day after From date (From and To cannot be the same date).");
      return;
    }

    const roomsToBlock = blockAllUnits ? [null] : selectedRooms;
    setIsSubmitting(true);

    try {
      if (isPending) {
        // Pending mode (for newly created room before save)
        const newEntries = roomsToBlock.map((rNum) => ({
          from,
          to,
          reason: reason.trim() || undefined,
          roomNumber: rNum || undefined,
        }));

        if (onAddPending) {
          onAddPending(newEntries);
        }
        toast.success(
          blockAllUnits
            ? `All category units blocked for ${formatDate(from, "en")} – ${formatDate(to, "en")}`
            : `Blocked ${roomsToBlock.length} room${roomsToBlock.length === 1 ? "" : "s"} (${roomsToBlock.join(", ")}) for ${formatDate(from, "en")} – ${formatDate(to, "en")}`
        );
      } else {
        // Active room mode (saves to API immediately)
        const requests = roomsToBlock.map((rNum) =>
          addBlockedDate(roomId, {
            from,
            to,
            reason: reason.trim() || undefined,
            roomNumber: rNum || undefined,
          })
        );

        const results = await Promise.allSettled(requests);
        const succeeded = results.filter((r) => r.status === "fulfilled").length;
        const failed = results.filter((r) => r.status === "rejected").length;

        if (succeeded > 0) {
          toast.success(
            blockAllUnits
              ? `All units blocked for ${formatDate(from, "en")} – ${formatDate(to, "en")}`
              : `Successfully blocked ${succeeded} room${succeeded === 1 ? "" : "s"} (${roomsToBlock.join(", ")})`
          );
        }
        if (failed > 0) {
          toast.error(`Failed to block ${failed} room(s).`);
        }
        await load();
      }

      // Reset date and reason fields, keeping room selection convenient for next entry
      setFrom("");
      setTo("");
      setReason("");
    } catch (err) {
      setError(getAdminErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Merge adjacent or overlapping date intervals per room into a single continuous line
  const mergeBlockedDateRanges = (rawItems) => {
    if (!rawItems || rawItems.length === 0) return [];
    const groups = {};
    for (const item of rawItems) {
      const key = item.roomNumber ? String(item.roomNumber).trim() : "__ALL__";
      if (!groups[key]) groups[key] = [];
      groups[key].push({ ...item });
    }

    const merged = [];

    for (const key of Object.keys(groups)) {
      const sorted = groups[key].sort((a, b) => {
        const fromA = a.from || a.blockDate || "";
        const fromB = b.from || b.blockDate || "";
        return fromA.localeCompare(fromB);
      });

      let current = null;

      for (const item of sorted) {
        const from = item.from || item.blockDate;
        const to = item.to || item.blockDate || from;
        const idList = item.ids ? [...item.ids] : item.id ? [item.id] : [];

        if (!current) {
          current = { ...item, from, to, ids: idList };
          continue;
        }

        // Check if item touches or overlaps with current (from <= current.to + 1 day)
        const currentToDate = new Date(current.to);
        const nextDay = new Date(currentToDate);
        nextDay.setDate(nextDay.getDate() + 1);
        const nextDayIso = nextDay.toISOString().slice(0, 10);

        if (from <= nextDayIso) {
          if (to > current.to) {
            current.to = to;
          }
          current.ids = Array.from(new Set([...current.ids, ...idList]));
          if (!current.reason && item.reason) current.reason = item.reason;
        } else {
          merged.push(current);
          current = { ...item, from, to, ids: idList };
        }
      }

      if (current) {
        merged.push(current);
      }
    }

    return merged.sort((a, b) => {
      const rA = a.roomNumber || "";
      const rB = b.roomNumber || "";
      if (rA !== rB) return rA.localeCompare(rB, undefined, { numeric: true });
      return (a.from || "").localeCompare(b.from || "");
    });
  };

  const handleRemove = async (idx, blockId, roomNum, allIds = []) => {
    if (isPending) {
      onRemovePending?.(idx);
      toast.success("Blocked date removed.");
      return;
    }
    try {
      const targetIds = allIds && allIds.length > 0 ? allIds : [blockId].filter(Boolean);
      await Promise.all(targetIds.map((id) => removeBlockedDate(roomId, id)));
      toast.success(roomNum ? `Room ${roomNum} unblocked.` : "Blocked date removed.");
      await load();
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    }
  };

  const rawDisplayItems = isPending ? pendingItems : items || [];
  const displayItems = mergeBlockedDateRanges(rawDisplayItems);

  // Filter items by selected filter room tab
  const filteredItems = displayItems.filter((b) => {
    if (filterRoom === "ALL") return true;
    if (filterRoom === "CATEGORY_ALL") return !b.roomNumber;
    return String(b.roomNumber) === String(filterRoom);
  });

  // Calculate day difference for human-friendly badge
  const getDaysCount = (fromDate, toDate) => {
    if (!fromDate || !toDate) return 1;
    const d1 = new Date(fromDate);
    const d2 = new Date(toDate);
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-line pb-4">
        <div>
          <h2 className="text-lg font-bold text-primary-950 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <span>Blocked Dates & Maintenance</span>
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select physical room numbers and date ranges to block rooms for maintenance, repair, or offline holding.
          </p>
        </div>
        {displayItems.length > 0 && (
          <span className="self-start sm:self-auto inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            {displayItems.length} active block{displayItems.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Main Block Configuration Form */}
      <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        {/* Room Numbers Selection Field (Dedicated Room Number Basis) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <span>Room Number(s) to Block</span>
              <span className="text-rose-500 font-bold">*</span>
              <span className="text-xs font-normal text-slate-500">
                (Click to toggle multiple rooms)
              </span>
            </label>

            <div className="flex items-center gap-2 text-xs">
              {uniqueRoomNumbers.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleSelectAllRooms}
                    className="font-medium text-primary-700 hover:text-primary-900 hover:underline cursor-pointer transition-colors"
                  >
                    Select All ({uniqueRoomNumbers.length})
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="font-medium text-slate-600 hover:text-slate-900 hover:underline cursor-pointer transition-colors"
                  >
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {/* Option to block entire category */}
            <button
              type="button"
              onClick={handleToggleBlockAllUnits}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer",
                blockAllUnits
                  ? "bg-amber-600 text-white border-amber-600 shadow-sm font-semibold ring-2 ring-amber-300"
                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
              )}
            >
              {blockAllUnits ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Square className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>Entire Category (All Units)</span>
            </button>

            {/* Physical Room Number Pills */}
            {uniqueRoomNumbers.length > 0 ? (
              uniqueRoomNumbers.map((num) => {
                const isSelected = selectedRooms.includes(num);
                return (
                  <button
                    key={`block-unit-${num}`}
                    type="button"
                    onClick={() => toggleRoomNumber(num)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-all cursor-pointer",
                      isSelected
                        ? "bg-primary-900 text-white border-primary-900 shadow-sm font-bold ring-2 ring-primary-400"
                        : "bg-white text-slate-800 border-slate-300 hover:border-primary-400 hover:bg-slate-50"
                    )}
                  >
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                    <span>Room {num}</span>
                  </button>
                );
              })
            ) : null}
          </div>

          {uniqueRoomNumbers.length === 0 && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
              No physical room numbers defined yet. You can block the <strong>Entire Category</strong> above, or enter room numbers above (e.g., 301, 302...) to block specific units.
            </div>
          )}

          {/* Selection Feedback Badge */}
          <div className="mt-2 text-xs">
            {blockAllUnits ? (
              <span className="font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-200">
                Blocking entire room category (all {uniqueRoomNumbers.length || "units"})
              </span>
            ) : selectedRooms.length > 0 ? (
              <span className="font-semibold text-primary-900 bg-primary-100/60 px-2 py-0.5 rounded border border-primary-200">
                {selectedRooms.length} room{selectedRooms.length === 1 ? "" : "s"} selected:{" "}
                {selectedRooms.join(", ")}
              </span>
            ) : (
              <span className="text-slate-500 italic">No room numbers selected. Click one or more room pills above.</span>
            )}
          </div>
        </div>

        {/* Date Ranges and Reason Row */}
        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_1.8fr_auto] pt-1">
          <Input
            name="blockFrom"
            type="date"
            label="From *"
            min={today}
            value={from}
            onChange={handleFromChange}
            required
          />
          <Input
            name="blockTo"
            type="date"
            label="To *"
            min={from ? addDaysISO(from, 1) : (today ? addDaysISO(today, 1) : "")}
            value={to}
            onChange={handleToChange}
            required
          />
          <Input
            name="blockReason"
            label="Reason (optional)"
            placeholder="e.g. Painting, AC Repair, Plumbing"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="sm:pb-0.5">
            <Button
              type="button"
              onClick={handleBlock}
              loading={isSubmitting}
              className="w-full sm:w-auto font-semibold whitespace-nowrap"
            >
              <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" />
              {blockAllUnits
                ? "Block All Units"
                : selectedRooms.length > 1
                ? `Block ${selectedRooms.length} Rooms`
                : "Block Room"}
            </Button>
          </div>
        </div>

        {error ? (
          <Notice tone="error" className="mt-2">
            {error}
          </Notice>
        ) : null}
      </div>

      {/* Active Blocked Dates Listing Section */}
      <div className="mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Current Blocked Dates ({displayItems.length})
          </h3>

          {/* Room Filter Pills when there are blocks */}
          {displayItems.length > 0 && uniqueRoomNumbers.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-medium mr-1">Filter by:</span>
              <button
                type="button"
                onClick={() => setFilterRoom("ALL")}
                className={cn(
                  "px-2 py-0.5 rounded text-xs transition-colors cursor-pointer",
                  filterRoom === "ALL"
                    ? "bg-slate-800 text-white font-semibold"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                All ({displayItems.length})
              </button>
              {uniqueRoomNumbers.map((num) => {
                const count = displayItems.filter((b) => String(b.roomNumber) === String(num)).length;
                if (count === 0) return null;
                return (
                  <button
                    key={`filter-pill-${num}`}
                    type="button"
                    onClick={() => setFilterRoom(num)}
                    className={cn(
                      "px-2 py-0.5 rounded text-xs font-mono transition-colors cursor-pointer",
                      filterRoom === num
                        ? "bg-primary-900 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    )}
                  >
                    Room {num} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* List of blocked dates */}
        <div className="space-y-2">
          {filteredItems.map((b, idx) => {
            const fromDate = b.from || b.blockDate;
            const toDate = b.to || b.blockDate;
            const days = getDaysCount(fromDate, toDate);
            const label =
              fromDate === toDate
                ? formatDate(fromDate, "en")
                : `${formatDate(fromDate, "en")} – ${formatDate(toDate, "en")}`;

            return (
              <div
                key={b.id ? `blocked-${b.id}` : `pending-${idx}-${b.roomNumber || "all"}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
                  {b.roomNumber ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-amber-100 text-amber-950 border border-amber-300">
                      Room {b.roomNumber}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-300">
                      All Rooms
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 font-medium text-slate-900">
                    <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>{label}</span>
                  </div>

                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                    {days} {days === 1 ? "day" : "days"}
                  </span>

                  {b.reason ? (
                    <span className="text-xs text-slate-600 italic">
                      · “{b.reason}”
                    </span>
                  ) : null}

                  {isPending && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      Pending Save
                    </span>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Remove blocked date"
                  title="Remove this block"
                  onClick={() => handleRemove(idx, b.id, b.roomNumber, b.ids)}
                  className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4 text-danger-600" aria-hidden="true" />
                </Button>
              </div>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
              {displayItems.length > 0
                ? "No blocked dates match the selected room filter."
                : "No blocked dates for this room category. All units are currently available for booking."}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
