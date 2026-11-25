"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Trash2 } from "lucide-react";
import { FormActions } from "@/components/admin/FormParts";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { Notice } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { adminCreateTariff, adminDeleteTariff, adminListTariffs, adminUpdateTariff } from "@/lib/api/tariffs.api";
import { adminListRooms } from "@/lib/api/rooms.api";
import { formatDate, formatINR } from "@/lib/utils/format";
import { pick } from "@/lib/utils/localize";

const tariffSchema = z
  .object({
    roomId: z.string().min(1, "validation.required"),
    planName: z.string().trim().min(1, "validation.required").max(80, "validation.tooLong"),
    baseRate: z.coerce.number("validation.number").positive("validation.number").max(1_000_000, "validation.number"),
    startDate: z.string().min(1, "validation.required"),
    endDate: z.string().optional(),
    season: z.string().trim().max(60, "validation.tooLong").optional(),
    taxPercent: z.union([z.literal(""), z.coerce.number("validation.number").min(0, "validation.number").max(100, "validation.number")]).optional(),
    isActive: z.boolean(),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, { path: ["endDate"], message: "validation.dateOrder" });

function TariffForm({ initial = {}, onSubmit, onCancel, submitting }) {
  const [rooms, setRooms] = useState([]);
  const targetRoomId = initial?.roomId ?? initial?.RoomId ?? initial?.room_id;
  const initialRoomId = targetRoomId != null ? String(targetRoomId) : "";
  const initialRoomName = initial?.roomName || initial?.RoomName || "";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(tariffSchema),
    defaultValues: {
      roomId: initialRoomId,
      planName: initial.planName || initial.PlanName || "Standard",
      baseRate: initial.baseRate ?? initial.BaseRate ?? "",
      startDate: (initial.startDate || initial.StartDate || "").slice(0, 10),
      endDate: (initial.endDate || initial.EndDate || "").slice(0, 10),
      season: initial.season || initial.Season || "",
      taxPercent: initial.taxPercent ?? initial.TaxPercent ?? "",
      isActive: (initial.isActive ?? initial.IsActive) !== false,
    },
  });

  const selectedRoomId = watch("roomId");

  useEffect(() => {
    let alive = true;
    adminListRooms({ pageSize: 100 })
      .then((r) => {
        if (!alive) return;
        const items = r.items || [];
        setRooms(items);
        if (initialRoomId) {
          setValue("roomId", initialRoomId, { shouldValidate: true });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [initialRoomId, setValue]);

  const roomRegister = register("roomId");

  return (
    <form
      onSubmit={handleSubmit((v) =>
        onSubmit({
          ...v,
          roomId: Number(v.roomId),
          endDate: v.endDate || null,
          season: v.season || null,
          taxPercent: v.taxPercent === "" ? null : v.taxPercent,
        })
      )}
      noValidate
      className="space-y-4"
    >
      <Notice tone="info">
        These are base rates. The backend calculates the final price for each booking, and changing a rate never alters bookings that are already confirmed.
      </Notice>
      <Select
        name="roomId"
        label="Room type"
        required
        error={errors.roomId?.message}
        {...roomRegister}
        value={selectedRoomId ?? initialRoomId ?? ""}
        onChange={(e) => {
          roomRegister.onChange(e);
          setValue("roomId", e.target.value, { shouldValidate: true, shouldDirty: true });
        }}
      >
        <option value="">Choose a room type…</option>
        {initialRoomId && !rooms.some((r) => String(r.id) === initialRoomId) && (
          <option value={initialRoomId}>
            {initialRoomName || `Room #${initialRoomId}`}
          </option>
        )}
        {rooms.map((r) => (
          <option key={r.id} value={String(r.id)}>
            {pick(r.name, "en") || r.nameEn || r.slug || `Room #${r.id}`}
          </option>
        ))}
      </Select>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="planName" label="Rate plan" required error={errors.planName?.message} {...register("planName")} />
        <Input name="baseRate" type="number" min={1} step="1" label="Base rate per night (₹)" required error={errors.baseRate?.message} {...register("baseRate")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="startDate" type="date" label="Effective from" required error={errors.startDate?.message} {...register("startDate")} />
        <Input name="endDate" type="date" label="Effective until" optionalText="optional" error={errors.endDate?.message} {...register("endDate")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="season" label="Season name" optionalText="optional" hint="For example: Festival season." error={errors.season?.message} {...register("season")} />
        <div>
          <Input
            name="taxPercent"
            type="number"
            min={0}
            max={100}
            step="0.01"
            label="Tax % (GST)"
            optionalText="only if applicable"
            hint="Leave blank or 0% for tax-exempt / inclusive."
            error={errors.taxPercent?.message}
            {...register("taxPercent")}
          />
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-muted font-medium">Quick GST:</span>
            <button
              type="button"
              onClick={() => setValue("taxPercent", "")}
              className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted hover:bg-white hover:text-ink transition-colors"
            >
              0% (Exempt)
            </button>
            <button
              type="button"
              onClick={() => setValue("taxPercent", 12)}
              className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
            >
              12% GST
            </button>
            <button
              type="button"
              onClick={() => setValue("taxPercent", 18)}
              className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
            >
              18% GST
            </button>
          </div>
        </div>
      </div>
      <Checkbox name="isActive" label="Active" {...register("isActive")} />
      <FormActions onCancel={onCancel} submitting={submitting} />
    </form>
  );
}

export function TariffsManager() {
  return (
    <ResourceManager
      config={{
        title: "Tariffs",
        singular: "Tariff",
        description: "Base rates per room type, with effective dates and seasonal rates.",
        searchPlaceholder: "Search tariffs…",
        fetcher: adminListTariffs,
        create: adminCreateTariff,
        update: adminUpdateTariff,
        remove: adminDeleteTariff,
        Form: TariffForm,
        statusOptions: [
          { value: "", label: "All" },
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ],
        columns: ({ onEdit, onDelete }) => [
          { key: "roomId", header: "Room type", primary: true, render: (t) => <span className="font-semibold text-primary-900">{t.roomName || t.roomId}</span> },
          { key: "planName", header: "Plan", render: (t) => t.planName },
          { key: "season", header: "Season", hideOnMobile: true, render: (t) => t.season || "—" },
          { key: "baseRate", header: "Base rate", sortable: true, render: (t) => formatINR(t.baseRate) },
          { key: "startDate", header: "Effective", render: (t) => `${formatDate(t.startDate, "en")}${t.endDate ? ` → ${formatDate(t.endDate, "en")}` : " onwards"}` },
          {
            key: "taxPercent",
            header: "Tax",
            hideOnMobile: true,
            render: (t) => {
              const val = Number(t.taxPercent);
              if (!Number.isFinite(val) || val <= 0) {
                return <StatusBadge tone="gray">Exempt (0%)</StatusBadge>;
              }
              return <StatusBadge tone="blue">{val}% GST</StatusBadge>;
            },
          },
          { key: "isActive", header: "Status", render: (t) => <StatusBadge tone={t.isActive ? "green" : "gray"}>{t.isActive ? "Active" : "Inactive"}</StatusBadge> },
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (t) => (
              <div className="flex justify-end items-center gap-1">
                <div className="relative group inline-flex">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(t)} title="Edit tariff" aria-label="Edit tariff">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-[#102B50] px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30">
                    Edit
                    <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#102B50]" />
                  </span>
                </div>
                <div className="relative group inline-flex">
                  <Button variant="ghost" size="sm" onClick={() => onDelete(t)} title="Delete tariff" aria-label="Delete tariff">
                    <Trash2 className="h-4 w-4 text-danger-600" aria-hidden="true" />
                  </Button>
                  <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-danger-700 px-2 py-0.5 text-[11px] font-medium text-white shadow-lg z-30">
                    Delete
                    <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-danger-700" />
                  </span>
                </div>
              </div>
            ),
          },
        ],
      }}
    />
  );
}
