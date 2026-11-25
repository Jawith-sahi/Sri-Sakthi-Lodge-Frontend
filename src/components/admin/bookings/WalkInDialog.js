"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Calendar, Check, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/States";
import { adminCreateBooking } from "@/lib/api/bookings.api";
import { adminListRooms, listBlockedDates } from "@/lib/api/rooms.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { walkInSchema } from "@/lib/schemas";
import { addDaysISO, formatDate, todayIST } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

/** Manual / walk-in booking dialog with room number dropdown & blocked dates enforcement. */
export function WalkInDialog({ open, onClose, onCreated }) {
  const [rooms, setRooms] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [loadingBlocked, setLoadingBlocked] = useState(false);
  const [error, setError] = useState("");
  const [selectedRooms, setSelectedRooms] = useState([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(walkInSchema),
    defaultValues: {
      roomId: "",
      roomNumber: "",
      checkIn: "",
      checkOut: "",
      adults: 1,
      children: 0,
      rooms: 1,
      name: "",
      phone: "",
      email: "",
      notes: "",
    },
  });

  const selectedRoomId = watch("roomId");
  const currentCheckIn = watch("checkIn");
  const currentCheckOut = watch("checkOut");

  // Load active rooms on modal open
  useEffect(() => {
    if (!open) return;
    const today = todayIST();
    reset({
      roomId: "",
      roomNumber: "",
      checkIn: today,
      checkOut: addDaysISO(today, 1),
      adults: 1,
      children: 0,
      rooms: 1,
      name: "",
      phone: "",
      email: "",
      notes: "",
    });
    setSelectedRooms([]);
    setError("");
    setBlockedDates([]);

    adminListRooms({ status: "active", pageSize: 100 })
      .then((res) => setRooms(res.items || []))
      .catch((e) => setError(getAdminErrorMessage(e)));
  }, [open, reset]);

  // Load blocked dates whenever selected room type changes
  useEffect(() => {
    setSelectedRooms([]);
    if (!selectedRoomId) {
      setBlockedDates([]);
      setValue("roomNumber", "");
      setValue("rooms", 1);
      return;
    }
    setLoadingBlocked(true);
    listBlockedDates(selectedRoomId)
      .then((data) => {
        setBlockedDates(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.error("Failed to load blocked dates for room:", e);
        setBlockedDates([]);
      })
      .finally(() => setLoadingBlocked(false));
  }, [selectedRoomId, setValue]);

  // Find the selected room details
  const currentRoom = useMemo(() => {
    return rooms.find((r) => String(r.id) === String(selectedRoomId));
  }, [rooms, selectedRoomId]);

  // Extract and sanitize physical room numbers for this room type
  const availableUnitNumbers = useMemo(() => {
    if (!currentRoom) return [];
    const raw = currentRoom.roomNumbers;
    return Array.from(
      new Set(
        (Array.isArray(raw)
          ? raw
          : typeof raw === "string"
          ? raw.split(",").map((s) => s.trim()).filter(Boolean)
          : []
        ).map((n) => String(n).trim()).filter(Boolean)
      )
    ).sort((a, b) => Number(a) - Number(b));
  }, [currentRoom]);

  // Check if a specific room number conflicts with any blocked dates for the given checkIn & checkOut
  const getBlockedConflict = (roomNum, cIn, cOut) => {
    if (!cIn || !cOut) return null;
    return blockedDates.find((b) => {
      // If block has no roomNumber, the entire category is blocked.
      // If block has a roomNumber, check if it matches the target unit.
      const matchUnit = !b.roomNumber || String(b.roomNumber).trim() === String(roomNum).trim();
      if (!matchUnit) return false;

      const bFrom = b.from || b.blockDate;
      const bTo = b.to || b.blockDate || bFrom;
      // Hotel night collision: bFrom < cOut AND bTo > cIn
      return bFrom < cOut && bTo > cIn;
    });
  };

  // Check if any currently selected room number has an active block conflict
  const activeConflicts = useMemo(() => {
    if (selectedRooms.length === 0 || !currentCheckIn || !currentCheckOut) return [];
    return selectedRooms
      .map((num) => {
        const conflict = getBlockedConflict(num, currentCheckIn, currentCheckOut);
        return conflict ? { roomNumber: num, ...conflict } : null;
      })
      .filter(Boolean);
  }, [selectedRooms, currentCheckIn, currentCheckOut, blockedDates]);

  // Multi-select room toggling
  const toggleRoomNumber = (num) => {
    const conflict = getBlockedConflict(num, currentCheckIn, currentCheckOut);
    if (conflict) return;

    setSelectedRooms((prev) => {
      const next = prev.includes(num)
        ? prev.filter((r) => r !== num)
        : [...prev, num].sort((a, b) => Number(a) - Number(b));

      setValue("roomNumber", next.join(", "), { shouldValidate: true });
      setValue("rooms", next.length || 1, { shouldValidate: true });
      return next;
    });
    if (error) setError("");
  };

  const selectAllAvailable = () => {
    const available = availableUnitNumbers.filter(
      (num) => !getBlockedConflict(num, currentCheckIn, currentCheckOut)
    );
    setSelectedRooms(available);
    setValue("roomNumber", available.join(", "), { shouldValidate: true });
    setValue("rooms", available.length || 1, { shouldValidate: true });
    if (error) setError("");
  };

  const clearSelection = () => {
    setSelectedRooms([]);
    setValue("roomNumber", "", { shouldValidate: true });
    setValue("rooms", 1, { shouldValidate: true });
    if (error) setError("");
  };

  // Auto-advance check-out date if check-in advances beyond it
  const handleCheckInChange = (e) => {
    const val = e.target.value;
    setValue("checkIn", val, { shouldValidate: true });
    if (val && (!currentCheckOut || currentCheckOut <= val)) {
      setValue("checkOut", addDaysISO(val, 1), { shouldValidate: true });
    }
  };

  const onSubmit = async (values) => {
    setError("");

    if (selectedRooms.length === 0) {
      setError("Please select at least one room number.");
      return;
    }

    if (activeConflicts.length > 0) {
      const conflictNums = activeConflicts.map((c) => c.roomNumber).join(", ");
      setError(
        `Selected Room(s) ${conflictNums} are blocked for maintenance on these dates. Please unselect them or change dates.`
      );
      return;
    }

    try {
      const booking = await adminCreateBooking({
        roomId: values.roomId,
        roomNumber: selectedRooms.join(", "),
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        adults: Number(values.adults) || 1,
        children: Number(values.children) || 0,
        rooms: selectedRooms.length,
        guest: {
          name: values.name,
          phone: values.phone,
          email: values.email || undefined,
          notes: values.notes || undefined,
        },
      });
      onCreated(booking);
    } catch (e) {
      setError(getAdminErrorMessage(e));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Walk-in booking"
      description="Create a booking for a guest at the desk."
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {error ? <Notice tone="error">{error}</Notice> : null}

        {/* Room Type Selection */}
        <Select
          name="roomId"
          label="Room type *"
          required
          error={errors.roomId?.message}
          {...register("roomId")}
        >
          <option value="">Choose a room type…</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {pick(r.name, "en") || r.nameEn || r.slug || `Room #${r.id}`}
            </option>
          ))}
        </Select>

        {/* Multi-select Room Number Field */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <span>Room Number(s) *</span>
              <span className="text-xs font-normal text-slate-500">
                (Click to select/unselect rooms)
              </span>
            </label>

            {selectedRoomId && availableUnitNumbers.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={selectAllAvailable}
                  className="font-medium text-primary-700 hover:text-primary-900 hover:underline cursor-pointer transition-colors"
                >
                  Select All Available
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="font-medium text-slate-500 hover:text-slate-800 hover:underline cursor-pointer transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            )}
          </div>

          <div
            className={`rounded-xl border p-3.5 transition-all ${
              errors.roomNumber ? "border-rose-300 bg-rose-50/20" : "border-slate-200 bg-slate-50/60"
            }`}
          >
            {!selectedRoomId ? (
              <p className="text-xs text-muted italic">Choose a room type first to select room numbers…</p>
            ) : loadingBlocked ? (
              <p className="text-xs text-muted">Checking room availability…</p>
            ) : availableUnitNumbers.length === 0 ? (
              <p className="text-xs text-muted italic">No physical room numbers defined for this room type.</p>
            ) : (
              <div className="space-y-3">
                {/* Active Selection Summary */}
                {selectedRooms.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {selectedRooms.length} room{selectedRooms.length === 1 ? "" : "s"} selected
                    </span>
                    <span className="text-xs text-slate-600 font-medium">
                      ({selectedRooms.map((r) => `Room ${r}`).join(", ")})
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 font-medium flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    Please click on the room numbers below to select them for this booking.
                  </p>
                )}

                {/* Multi-select Buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {availableUnitNumbers.map((num) => {
                    const conflict = getBlockedConflict(num, currentCheckIn, currentCheckOut);
                    const isBlocked = Boolean(conflict);
                    const isSelected = selectedRooms.includes(num);
                    const bFrom = conflict?.from || conflict?.blockDate;
                    const bTo = conflict?.to || conflict?.blockDate || bFrom;

                    if (isBlocked) {
                      return (
                        <span
                          key={`walkin-room-${num}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-500 border border-rose-200 cursor-not-allowed select-none line-through"
                          title={`Blocked: ${formatDate(bFrom, "en")} – ${formatDate(bTo, "en")}${conflict.reason ? ` (${conflict.reason})` : ""}`}
                        >
                          Room {num} (BLOCKED)
                        </span>
                      );
                    }

                    return (
                      <button
                        key={`walkin-room-${num}`}
                        type="button"
                        onClick={() => toggleRoomNumber(num)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
                          isSelected
                            ? "bg-primary-900 text-white border-primary-900 shadow-sm ring-2 ring-primary-300"
                            : "bg-white hover:bg-primary-50 text-slate-800 border-slate-300 hover:border-primary-400"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? "bg-emerald-400 ring-1 ring-white" : "bg-emerald-500"
                          }`}
                        />
                        Room {num}
                        {isSelected ? <Check className="h-3.5 w-3.5 ml-0.5" /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {errors.roomNumber && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.roomNumber.message}</p>
          )}

          {/* Conflict Warning Banner if any selected room is blocked */}
          {activeConflicts.length > 0 && (
            <div className="mt-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  Selected Room {activeConflicts.map((c) => c.roomNumber).join(", ")} is BLOCKED for maintenance on these dates!
                </p>
                <p className="mt-1 font-semibold text-rose-900">
                  Please click to unselect the blocked room(s) or change the check-in / check-out dates.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Check-in and Check-out Date Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="checkIn"
            type="date"
            label="Check-in *"
            min={todayIST()}
            required
            error={errors.checkIn?.message}
            {...register("checkIn", { onChange: handleCheckInChange })}
          />
          <Input
            name="checkOut"
            type="date"
            label="Check-out *"
            min={currentCheckIn || todayIST()}
            required
            error={errors.checkOut?.message}
            {...register("checkOut")}
          />
        </div>

        {/* Occupancy and Total Selected Rooms Count */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            name="adults"
            type="number"
            min={1}
            label="Adults"
            error={errors.adults?.message}
            {...register("adults")}
          />
          <Input
            name="children"
            type="number"
            min={0}
            label="Children"
            error={errors.children?.message}
            {...register("children")}
          />
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Total selected rooms
            </label>
            <input
              type="number"
              value={selectedRooms.length}
              disabled
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-bold text-slate-800 cursor-not-allowed select-none shadow-none"
            />
            {errors.rooms && (
              <p className="mt-1 text-xs text-rose-600 font-medium">{errors.rooms.message}</p>
            )}
          </div>
        </div>

        {/* Guest Information */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="name"
            label="Guest name *"
            required
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            name="phone"
            type="tel"
            inputMode="numeric"
            label="Mobile number *"
            required
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        <Input
          name="email"
          type="email"
          label="Email (optional)"
          error={errors.email?.message}
          {...register("email")}
        />

        <Textarea
          name="notes"
          label="Notes (optional)"
          rows={2}
          error={errors.notes?.message}
          {...register("notes")}
        />

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={selectedRooms.length === 0 || activeConflicts.length > 0}
            className="w-full sm:w-auto font-semibold"
          >
            Create booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
