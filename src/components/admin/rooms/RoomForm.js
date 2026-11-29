"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Trash2,
  Sparkles,
  IndianRupee,
  Calendar,
  Percent,
  Pencil,
  Tag,
  Check,
  X,
  AlertCircle,
  BadgePercent,
} from "lucide-react";
import { toast } from "sonner";
import { BlockedDates } from "@/components/admin/rooms/BlockedDates";
import { Button, LinkButton } from "@/components/ui/Button";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Notice } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  addBlockedDate,
  adminListRooms,
  createRoom,
  createRoomType,
  deleteRoomImage,
  getRoomTypes,
  reorderRoomImages,
  updateRoom,
  uploadRoomImage,
} from "@/lib/api/rooms.api";
import {
  adminCreateTariff,
  adminDeleteTariff,
  adminListTariffs,
  adminUpdateTariff,
} from "@/lib/api/tariffs.api";
import {
  adminCreateOffer,
  adminDeleteOffer,
  adminListOffers,
  adminUpdateOffer,
} from "@/lib/api/offers.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { formatDate, formatINR, todayIST } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const roomSchema = z.object({
  nameEn: z.string().trim().min(2, "Please select or enter a room type."),
  nameTa: z.string().trim().optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.")
    .optional()
    .or(z.literal("")),
  isAc: z.boolean(),
  maxOccupancy: z.coerce
    .number("validation.number")
    .int("validation.number")
    .min(1, "validation.number")
    .max(20, "validation.number"),
  startingPrice: z.coerce
    .number("validation.number")
    .positive("Please enter a valid base tariff per night (e.g. 1300)")
    .max(1_000_000, "Amount too large"),
  taxPercent: z
    .union([
      z.literal(""),
      z.coerce.number("validation.number").min(0, "Min 0%").max(100, "Max 100%"),
    ])
    .optional(),
  planName: z.string().trim().max(80, "Plan name too long").optional(),
  shortEn: z.string().trim().max(200, "validation.tooLong").optional(),
  shortTa: z.string().trim().max(200, "validation.tooLong").optional(),
  descEn: z.string().trim().max(3000, "validation.tooLong").optional(),
  descTa: z.string().trim().max(3000, "validation.tooLong").optional(),
  totalUnits: z.coerce.number().int().min(1, "At least 1 unit").max(500),
  roomNumbers: z.string().trim().min(1, "Room numbers are required"),
  isActive: z.boolean(),
  amenities: z.array(z.object({ en: z.string().trim(), ta: z.string().trim().optional() })),
}).superRefine((data, ctx) => {
  const expectedUnits = Number(data.totalUnits) || 0;
  const list = (data.roomNumbers || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (expectedUnits > 0 && list.length !== expectedUnits) {
    ctx.addIssue({
      code: "custom",
      path: ["roomNumbers"],
      message:
        list.length > expectedUnits
          ? `Total units is ${expectedUnits}, but you entered ${list.length} room numbers. Only ${expectedUnits} room number${expectedUnits === 1 ? "" : "s"} allowed.`
          : `Total units is ${expectedUnits}, but you entered ${list.length} room number${list.length === 1 ? "" : "s"}. Please enter exactly ${expectedUnits} room numbers.`,
    });
  }

  const seen = new Set();
  const duplicates = [];
  for (const num of list) {
    const lower = num.toLowerCase();
    if (seen.has(lower)) {
      duplicates.push(num);
    }
    seen.add(lower);
  }
  if (duplicates.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["roomNumbers"],
      message: `Duplicate room number: ${Array.from(new Set(duplicates)).join(", ")}. Each room number must be unique.`,
    });
  }
});

function slugify(text) {
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toForm(room) {
  const unitsCount = Number(room?.totalUnits) || (room?.roomNumbers?.length) || 1;
  const existingNums = Array.from(new Set((room?.roomNumbers || []).map((s) => String(s).trim()).filter(Boolean)));

  let roomNumbersStr = existingNums.join(", ");
  if (!roomNumbersStr && unitsCount > 0) {
    // If backend room numbers were unpopulated, fallback to sensible floor sequence
    const roomIdNum = Number(room?.id || 1);
    const startNum = roomIdNum === 8 ? 301 : roomIdNum === 9 ? 201 : (roomIdNum * 100) + 1;
    const generated = Array.from({ length: unitsCount }, (_, i) => String(startNum + i));
    roomNumbersStr = generated.join(", ");
  }

  return {
    nameEn: room?.nameEn || room?.name?.en || (typeof room?.name === "string" ? room.name : "") || "",
    nameTa: room?.nameTa || room?.name?.ta || "",
    slug: room?.slug || "",
    isAc: Boolean(room?.isAc),
    maxOccupancy: room?.maxOccupancy ?? 2,
    startingPrice:
      room?.startingPrice != null && Number(room?.startingPrice) > 0
        ? room.startingPrice
        : "",
    taxPercent: room?.taxPercent ?? "",
    planName: room?.planName || "Standard Rate",
    shortEn:
      room?.shortDescEn ||
      room?.shortDescription?.en ||
      (typeof room?.shortDescription === "string" ? room.shortDescription : "") ||
      "",
    shortTa: room?.shortDescTa || room?.shortDescription?.ta || "",
    descEn:
      room?.descriptionEn ||
      room?.description?.en ||
      (typeof room?.description === "string" ? room.description : "") ||
      "",
    descTa: room?.descriptionTa || room?.description?.ta || "",
    totalUnits: unitsCount,
    roomNumbers: roomNumbersStr,
    isActive: room ? room.isActive !== false : true,
    amenities: (room?.amenities || []).map((a) => ({
      en: a.labelEn || a.label?.en || (typeof a.label === "string" ? a.label : "") || "",
      ta: a.labelTa || a.label?.ta || "",
    })),
  };
}

function toPayload(v) {
  const roomNumbers = (v.roomNumbers || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const cleanSlug = (v.slug || "").trim() || slugify(v.nameEn);
  const totalUnits = Number(v.totalUnits) || roomNumbers.length || 1;

  return {
    slug: cleanSlug,
    nameEn: v.nameEn.trim(),
    nameTa: (v.nameTa || "").trim(),
    shortDescEn: (v.shortEn || "").trim(),
    shortDescTa: (v.shortTa || "").trim(),
    descriptionEn: (v.descEn || "").trim(),
    descriptionTa: (v.descTa || "").trim(),
    isAc: Boolean(v.isAc),
    maxOccupancy: Number(v.maxOccupancy) || 2,
    startingPrice: Number(v.startingPrice) || 0,
    totalUnits,
    roomNumbers,
    isActive: Boolean(v.isActive),
    amenities: (v.amenities || [])
      .filter((a) => a.en && a.en.trim())
      .map((a) => ({
        key: a.en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        labelEn: a.en.trim(),
        labelTa: (a.ta || "").trim(),
        label: {
          en: a.en.trim(),
          ta: (a.ta || "").trim(),
        },
      })),
    name: {
      en: v.nameEn.trim(),
      ta: (v.nameTa || "").trim(),
    },
    shortDescription: {
      en: (v.shortEn || "").trim(),
      ta: (v.shortTa || "").trim(),
    },
    description: {
      en: (v.descEn || "").trim(),
      ta: (v.descTa || "").trim(),
    },
  };
}

/** Add / edit a room type with unified Tariff & Pricing workflow. */
export function RoomForm({ room }) {
  const router = useRouter();
  const [images, setImages] = useState(room?.images || []);
  const [pendingPhotoFiles, setPendingPhotoFiles] = useState([]);
  const [pendingBlockedDates, setPendingBlockedDates] = useState([]);
  const [serverError, setServerError] = useState("");
  const isEdit = Boolean(room?.id);

  // Room Types loaded from Database based on IsActive = 1
  const [roomTypes, setRoomTypes] = useState([]);
  const [loadingRoomTypes, setLoadingRoomTypes] = useState(true);

  // Quick-add new room type inline state
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeNameEn, setNewTypeNameEn] = useState("");
  const [newTypeNameTa, setNewTypeNameTa] = useState("");
  const [newTypeIsAc, setNewTypeIsAc] = useState(false);
  const [newTypeOccupancy, setNewTypeOccupancy] = useState(2);
  const [addingType, setAddingType] = useState(false);

  // Tariffs state for this room
  const [roomTariffs, setRoomTariffs] = useState([]);
  const [loadingTariffs, setLoadingTariffs] = useState(false);
  const [showSeasonalCard, setShowSeasonalCard] = useState(false);
  const [editingTariffId, setEditingTariffId] = useState(null);
  const [seasonalForm, setSeasonalForm] = useState({
    planName: "",
    baseRate: "",
    startDate: "",
    endDate: "",
    season: "",
    taxPercent: "",
    isActive: true,
  });
  const [savingSeasonal, setSavingSeasonal] = useState(false);

  // Merged Room Offer state
  const [offerState, setOfferState] = useState({
    id: null,
    hasOffer: false,
    titleEn: "",
    titleTa: "",
    discountPercent: 10,
    offerPrice: "",
    startDate: todayIST(),
    endDate: "",
    descEn: "",
    descTa: "",
    termsEn: "",
    termsTa: "",
    imageUrl: "",
    isPublished: true,
  });
  const [offerErrors, setOfferErrors] = useState({});

  // All allocated room numbers across other rooms in the hotel to prevent duplicate assignment
  const [allocatedRoomsMap, setAllocatedRoomsMap] = useState({});
  const [existingRoomsList, setExistingRoomsList] = useState([]);
  const [loadingAllocatedRooms, setLoadingAllocatedRooms] = useState(true);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(roomSchema), defaultValues: toForm(room) });
  const { fields, append, remove } = useFieldArray({ control, name: "amenities" });

  // Sync form when room prop changes or loads
  useEffect(() => {
    if (room) {
      reset(toForm(room));
      if (room.images) setImages(room.images);
    }
  }, [room, reset]);

  // Load all currently allocated room numbers across the lodge to protect against collisions
  useEffect(() => {
    let active = true;
    async function loadAllocatedRooms() {
      try {
        setLoadingAllocatedRooms(true);
        const paged = await adminListRooms({ pageSize: 100 });
        const list = paged?.items || (Array.isArray(paged) ? paged : []);
        const map = {};
        for (const r of list) {
          if (room?.id && Number(r.id) === Number(room.id)) continue;
          const rName = r.nameEn || r.name?.en || `Room ${r.id}`;
          const nums = Array.isArray(r.roomNumbers)
            ? r.roomNumbers
            : typeof r.roomNumbers === "string"
            ? r.roomNumbers.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
          for (const n of nums) {
            if (n) {
              map[String(n).trim().toLowerCase()] = rName;
            }
          }
        }
        if (active) {
          setAllocatedRoomsMap(map);
          setExistingRoomsList(list);
        }
      } catch (err) {
        console.error("Failed to load allocated room numbers:", err);
      } finally {
        if (active) setLoadingAllocatedRooms(false);
      }
    }
    loadAllocatedRooms();
    return () => {
      active = false;
    };
  }, [room?.id]);

  const currentNameEn = watch("nameEn");
  const currentStartingPrice = watch("startingPrice");
  const currentTotalUnits = Number(watch("totalUnits")) || 0;
  const rawRoomNumbers = watch("roomNumbers");
  const parsedUnitsList = (rawRoomNumbers || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const standardRate = Number(currentStartingPrice) || 0;
  const discountVal = Number(offerState.discountPercent) || 0;
  // Formula: Customer Price = Original Price − (Original Price × Discount Percentage / 100)
  const calcPrice =
    discountVal > 0 && standardRate > 0
      ? Math.max(0, Math.round(standardRate - (standardRate * discountVal) / 100))
      : standardRate;

  // Auto-suggest next sequential room numbers that are completely unallocated across the lodge
  const handleAutoSuggestNumbers = () => {
    const units = currentTotalUnits || 1;
    const used = new Set(Object.keys(allocatedRoomsMap));
    let startRange = 101;
    const nameLower = (currentNameEn || "").toLowerCase();
    if (nameLower.includes("five") || nameLower.includes("pent") || nameLower.includes("4")) {
      startRange = 401;
    } else if (nameLower.includes("standard") || nameLower.includes("triple") || nameLower.includes("3")) {
      startRange = 301;
    } else if (nameLower.includes("double") || nameLower.includes("deluxe") || nameLower.includes("2")) {
      startRange = 201;
    }

    const ranges = [startRange, 101, 201, 301, 401, 501];
    let found = [];

    for (const start of ranges) {
      const candidate = [];
      for (let i = 0; i < units; i++) {
        const numStr = String(start + i);
        if (!used.has(numStr.toLowerCase())) {
          candidate.push(numStr);
        }
      }
      if (candidate.length === units) {
        found = candidate;
        break;
      }
    }

    if (found.length === 0) {
      let num = 101;
      while (found.length < units && num < 999) {
        const s = String(num);
        if (!used.has(s.toLowerCase())) {
          found.push(s);
        }
        num++;
      }
    }

    if (found.length > 0) {
      setValue("roomNumbers", found.join(", "), { shouldValidate: true });
      toast.success(`Suggested ${found.length} room numbers: ${found.join(", ")}`);
    } else {
      toast.error("Could not find available room numbers.");
    }
  };

  const dynamicPlaceholder =
    currentNameEn?.toLowerCase().includes("five") || currentNameEn?.toLowerCase().includes("4")
      ? "e.g. 401, 402, 403, 404, 405"
      : currentNameEn?.toLowerCase().includes("stand") || currentNameEn?.toLowerCase().includes("3")
      ? "e.g. 301, 302, 303, 304, 305"
      : currentNameEn?.toLowerCase().includes("doub") || currentNameEn?.toLowerCase().includes("2")
      ? "e.g. 201, 202, 203..."
      : "e.g. 101, 102, 103, 104, 105";

  // Keep offerPrice synchronized automatically with the calculated customer price
  useEffect(() => {
    if (offerState.hasOffer && standardRate > 0) {
      const calculated = Math.max(0, Math.round(standardRate - (standardRate * discountVal) / 100));
      setOfferState((s) => (s.offerPrice !== String(calculated) ? { ...s, offerPrice: String(calculated) } : s));
    }
  }, [standardRate, discountVal, offerState.hasOffer]);

  // Load active room types from DB on mount
  useEffect(() => {
    let active = true;
    async function loadTypes() {
      try {
        setLoadingRoomTypes(true);
        const data = await getRoomTypes(true);
        if (active) {
          setRoomTypes(data || []);
        }
      } catch (e) {
        console.error("Failed to load room types from DB:", e);
      } finally {
        if (active) setLoadingRoomTypes(false);
      }
    }
    loadTypes();
    return () => {
      active = false;
    };
  }, []);

  // Load existing tariffs for this room in Edit mode
  const refreshTariffs = async () => {
    if (!room?.id) return;
    try {
      setLoadingTariffs(true);
      const res = await adminListTariffs({ pageSize: 100 });
      const items = res?.items || (Array.isArray(res) ? res : []);
      const matched = items.filter(
        (t) => Number(t.roomId || t.RoomId) === Number(room.id)
      );
      setRoomTariffs(matched);

      // Pre-fill starting price or tax if empty in form
      const standard =
        matched.find((t) => !t.endDate && (t.season === "Regular" || !t.season)) ||
        matched[0];
      if (standard) {
        if (!currentStartingPrice || Number(currentStartingPrice) === 0) {
          setValue("startingPrice", standard.baseRate, { shouldValidate: true });
        }
        if (standard.taxPercent != null && watch("taxPercent") === "") {
          setValue("taxPercent", standard.taxPercent);
        }
        if (
          standard.planName &&
          (!watch("planName") || watch("planName") === "Standard Rate")
        ) {
          setValue("planName", standard.planName);
        }
      }
    } catch (e) {
      console.error("Failed to load room tariffs:", e);
    } finally {
      setLoadingTariffs(false);
    }
  };

  useEffect(() => {
    refreshTariffs();
  }, [room?.id]);

  const refreshOffer = async () => {
    if (!room?.id) return;
    try {
      const items = await adminListOffers();
      const list = Array.isArray(items) ? items : items?.items || [];
      const found = list.find((o) => Number(o.roomId) === Number(room.id));
      if (found) {
        setOfferState({
          id: found.id,
          hasOffer: true,
          titleEn: found.title?.en || found.titleEn || "",
          titleTa: found.title?.ta || found.titleTa || "",
          discountPercent: found.discountPercent != null ? found.discountPercent : 10,
          offerPrice: found.offerPrice != null ? found.offerPrice : "",
          startDate: found.startDate || todayIST(),
          endDate: found.endDate || "",
          descEn: found.displayDescription?.en || found.description?.en || found.descEn || "",
          descTa: found.displayDescription?.ta || found.description?.ta || found.descTa || "",
          termsEn: found.terms?.en || found.termsEn || "",
          termsTa: found.terms?.ta || found.termsTa || "",
          imageUrl: found.imageUrl || "",
          isPublished: Boolean(found.isPublished !== false),
        });
      }
    } catch (e) {
      console.warn("Failed to load room offer:", e);
    }
  };

  useEffect(() => {
    refreshOffer();
  }, [room?.id]);

  // Handle selecting a room type from dropdown
  const handleRoomTypeChange = (e) => {
    const selectedName = e.target.value;
    const selected = roomTypes.find((t) => t.nameEn === selectedName);

    setValue("nameEn", selectedName, { shouldValidate: true });

    if (selected) {
      if (selected.nameTa) {
        setValue("nameTa", selected.nameTa, { shouldValidate: true });
      }
      if (!watch("slug") || !isEdit) {
        const baseSlug = slugify(selected.nameEn);
        let uniqueSlug = baseSlug;
        let counter = 2;
        const usedSlugs = new Set(
          (existingRoomsList || []).map((r) => (r.slug || "").toLowerCase())
        );
        while (usedSlugs.has(uniqueSlug.toLowerCase())) {
          uniqueSlug = `${baseSlug}-${counter++}`;
        }
        setValue("slug", uniqueSlug, { shouldValidate: true });
      }
      setValue("isAc", Boolean(selected.isAc));
      if (!isEdit && selected.defaultOccupancy) {
        setValue("maxOccupancy", selected.defaultOccupancy);
      }
    }
  };

  // Handle creating a new room type inline
  const handleCreateRoomType = async () => {
    if (!newTypeNameEn.trim()) {
      toast.error("Please enter the room type name in English.");
      return;
    }
    setAddingType(true);
    try {
      const created = await createRoomType({
        nameEn: newTypeNameEn.trim(),
        nameTa: (newTypeNameTa || "").trim() || newTypeNameEn.trim(),
        isAc: newTypeIsAc,
        defaultOccupancy: Number(newTypeOccupancy) || 2,
        isActive: true,
      });

      toast.success(`Room type "${created.nameEn}" added to database.`);

      setRoomTypes((prev) => [...prev, created]);
      setValue("nameEn", created.nameEn, { shouldValidate: true });
      setValue("nameTa", created.nameTa || "", { shouldValidate: true });
      if (!watch("slug") || !isEdit) {
        const baseSlug = slugify(created.nameEn);
        let uniqueSlug = baseSlug;
        let counter = 2;
        const usedSlugs = new Set(
          (existingRoomsList || []).map((r) => (r.slug || "").toLowerCase())
        );
        while (usedSlugs.has(uniqueSlug.toLowerCase())) {
          uniqueSlug = `${baseSlug}-${counter++}`;
        }
        setValue("slug", uniqueSlug, { shouldValidate: true });
      }
      setValue("isAc", Boolean(created.isAc));
      if (!isEdit && created.defaultOccupancy) {
        setValue("maxOccupancy", created.defaultOccupancy);
      }

      setNewTypeNameEn("");
      setNewTypeNameTa("");
      setNewTypeIsAc(false);
      setNewTypeOccupancy(2);
      setShowAddType(false);
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setAddingType(false);
    }
  };

  // Photos management
  const handleImageUpload = async (file) => {
    if (isEdit) {
      return await uploadRoomImage(room.id, file);
    }
    const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const previewUrl = URL.createObjectURL(file);
    const item = {
      id: tempId,
      url: previewUrl,
      file,
      alt: { en: file.name, ta: "" },
    };
    setPendingPhotoFiles((prev) => [...prev, { tempId, file }]);
    return item;
  };

  const handleImageDelete = async (image) => {
    if (isEdit) {
      await deleteRoomImage(room.id, image.id);
      return;
    }
    setPendingPhotoFiles((prev) => prev.filter((p) => p.tempId !== image.id));
    if (image.url?.startsWith("blob:")) {
      URL.revokeObjectURL(image.url);
    }
  };

  const handleImageReorder = async (ids) => {
    if (isEdit) {
      await reorderRoomImages(room.id, ids);
    }
  };

  // Seasonal Tariff Actions
  const handleOpenAddSeasonal = () => {
    setEditingTariffId(null);
    setSeasonalForm({
      planName: "Peak Season Rate",
      baseRate: currentStartingPrice || "",
      startDate: todayIST(),
      endDate: "",
      season: "Festival",
      taxPercent: watch("taxPercent") || "",
      isActive: true,
    });
    setShowSeasonalCard(true);
  };

  const handleOpenEditSeasonal = (t) => {
    setEditingTariffId(t.id);
    setSeasonalForm({
      planName: t.planName || "Special Rate",
      baseRate: t.baseRate || "",
      startDate: (t.startDate || "").slice(0, 10),
      endDate: (t.endDate || "").slice(0, 10),
      season: t.season || "",
      taxPercent: t.taxPercent ?? "",
      isActive: t.isActive !== false,
    });
    setShowSeasonalCard(true);
  };

  const handleSaveSeasonal = async () => {
    if (!room?.id) return;
    if (!seasonalForm.planName.trim()) {
      toast.error("Please enter a plan or season name.");
      return;
    }
    if (!seasonalForm.baseRate || Number(seasonalForm.baseRate) <= 0) {
      toast.error("Please enter a valid tariff rate.");
      return;
    }
    if (!seasonalForm.startDate) {
      toast.error("Please enter a start date.");
      return;
    }

    setSavingSeasonal(true);
    try {
      const payload = {
        roomId: Number(room.id),
        planName: seasonalForm.planName.trim(),
        baseRate: Number(seasonalForm.baseRate),
        startDate: seasonalForm.startDate,
        endDate: seasonalForm.endDate || null,
        season: seasonalForm.season?.trim() || null,
        taxPercent:
          seasonalForm.taxPercent !== "" && seasonalForm.taxPercent != null
            ? Number(seasonalForm.taxPercent)
            : null,
        isActive: Boolean(seasonalForm.isActive),
      };

      if (editingTariffId) {
        await adminUpdateTariff(editingTariffId, payload);
        toast.success("Seasonal tariff updated.");
      } else {
        await adminCreateTariff(payload);
        toast.success("New seasonal tariff added.");
      }

      setShowSeasonalCard(false);
      setEditingTariffId(null);
      await refreshTariffs();
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    } finally {
      setSavingSeasonal(false);
    }
  };

  const handleDeleteSeasonal = async (id) => {
    if (!confirm("Are you sure you want to remove this tariff plan?")) return;
    try {
      await adminDeleteTariff(id);
      toast.success("Tariff plan removed.");
      await refreshTariffs();
    } catch (err) {
      toast.error(getAdminErrorMessage(err));
    }
  };

  // Main Form Submit: Saves Room and keeps Tariffs perfectly in sync
  const onSubmit = async (values) => {
    setServerError("");

    if (offerState.hasOffer) {
      const newOfferErrors = {};

      if (!offerState.titleEn?.trim()) {
        newOfferErrors.titleEn = "Please enter an Offer Title (English).";
      }

      const disc = Number(offerState.discountPercent);
      if (isNaN(disc) || disc <= 0 || disc > 100) {
        newOfferErrors.discountPercent = "Please enter a valid Discount Percentage between 1% and 100%.";
      }

      const start = (offerState.startDate || "").trim();
      const end = (offerState.endDate || "").trim();

      if (!start) {
        newOfferErrors.startDate = "Valid From date is required.";
      }

      if (!end) {
        newOfferErrors.endDate = "Valid Until date is required.";
      } else if (start && end < start) {
        newOfferErrors.endDate = "Valid Until date cannot be earlier than Valid From date.";
      }

      if (Object.keys(newOfferErrors).length > 0) {
        setOfferErrors(newOfferErrors);
        const firstErrMsg =
          newOfferErrors.startDate ||
          newOfferErrors.endDate ||
          newOfferErrors.titleEn ||
          newOfferErrors.discountPercent;
        toast.error(firstErrMsg);
        return;
      }
      setOfferErrors({});
    }

    // Cross-room unique room number validation to prevent duplicate collisions
    const unitList = (values.roomNumbers || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const roomConflicts = [];
    for (const num of unitList) {
      const owner = allocatedRoomsMap[num.toLowerCase()];
      if (owner) {
        roomConflicts.push(`Room "${num}" is already allocated to "${owner}"`);
      }
    }
    if (roomConflicts.length > 0) {
      toast.error(`${roomConflicts[0]}. Each physical room number in the lodge must be unique.`);
      return;
    }

    try {
      const payload = toPayload(values);

      if (isEdit) {
        await updateRoom(room.id, payload);

        // Sync standard rate tariff in Tariffs table
        const standardTariff =
          roomTariffs.find((t) => !t.endDate && (t.season === "Regular" || !t.season)) ||
          roomTariffs[0];

        const tariffPayload = {
          roomId: Number(room.id),
          planName: values.planName?.trim() || "Standard Rate",
          baseRate: Number(values.startingPrice),
          startDate: standardTariff?.startDate || "2024-01-01",
          endDate: standardTariff?.endDate || null,
          season: standardTariff?.season || "Regular",
          taxPercent:
            values.taxPercent !== "" && values.taxPercent != null
              ? Number(values.taxPercent)
              : null,
          isActive: true,
        };

        if (standardTariff?.id) {
          await adminUpdateTariff(standardTariff.id, tariffPayload);
        } else {
          await adminCreateTariff(tariffPayload);
        }

        // Save or update room offer (calculated Customer Price based on Discount Percentage)
        try {
          if (offerState.hasOffer && offerState.titleEn?.trim()) {
            const calculatedCustomerPrice = calcPrice;
            const offerPayload = {
              titleEn: offerState.titleEn.trim(),
              titleTa: offerState.titleTa?.trim() || "",
              title: { en: offerState.titleEn.trim(), ta: offerState.titleTa?.trim() || "" },
              descEn: JSON.stringify({
                roomId: Number(room.id),
                discountPercent: Number(offerState.discountPercent || 0),
                offerPrice: calculatedCustomerPrice,
              }),
              descTa: "",
              description: {
                en: JSON.stringify({
                  roomId: Number(room.id),
                  discountPercent: Number(offerState.discountPercent || 0),
                  offerPrice: calculatedCustomerPrice,
                }),
                ta: "",
              },
              termsEn: "",
              termsTa: "",
              terms: { en: "", ta: "" },
              imageUrl: "",
              startDate: offerState.startDate.trim(),
              endDate: offerState.endDate.trim(),
              isPublished: Boolean(offerState.isPublished),
              sortOrder: Number(room.id),
            };

            if (offerState.id) {
              await adminUpdateOffer(offerState.id, offerPayload);
            } else {
              await adminCreateOffer(offerPayload);
            }
          } else if (!offerState.hasOffer && offerState.id) {
            await adminDeleteOffer(offerState.id);
          }
        } catch (oErr) {
          console.warn("Room offer save error:", oErr);
        }

        toast.success("Room, Tariff & Offer saved successfully.");
        router.push("/admin/rooms");
      } else {
        const created = await createRoom(payload);

        // Automatically create primary tariff for the new room
        try {
          await adminCreateTariff({
            roomId: Number(created.id),
            planName: values.planName?.trim() || "Standard Rate",
            baseRate: Number(values.startingPrice),
            startDate: "2024-01-01",
            endDate: null,
            season: "Regular",
            taxPercent:
              values.taxPercent !== "" && values.taxPercent != null
                ? Number(values.taxPercent)
                : null,
            isActive: true,
          });
        } catch (tErr) {
          console.error("Tariff creation error:", tErr);
        }

        // Save room offer for newly created room
        if (offerState.hasOffer && offerState.titleEn?.trim()) {
          try {
            const calculatedCustomerPrice = calcPrice;
            await adminCreateOffer({
              titleEn: offerState.titleEn.trim(),
              titleTa: offerState.titleTa?.trim() || "",
              title: { en: offerState.titleEn.trim(), ta: offerState.titleTa?.trim() || "" },
              descEn: JSON.stringify({
                roomId: Number(created.id),
                discountPercent: Number(offerState.discountPercent || 0),
                offerPrice: calculatedCustomerPrice,
              }),
              descTa: "",
              description: {
                en: JSON.stringify({
                  roomId: Number(created.id),
                  discountPercent: Number(offerState.discountPercent || 0),
                  offerPrice: calculatedCustomerPrice,
                }),
                ta: "",
              },
              termsEn: "",
              termsTa: "",
              terms: { en: "", ta: "" },
              imageUrl: "",
              startDate: offerState.startDate.trim(),
              endDate: offerState.endDate.trim(),
              isPublished: Boolean(offerState.isPublished),
              sortOrder: Number(created.id),
            });
          } catch (oErr) {
            console.warn("Room offer creation error:", oErr);
          }
        }

        // Upload any pending photos
        if (pendingPhotoFiles.length > 0) {
          for (const item of pendingPhotoFiles) {
            try {
              await uploadRoomImage(created.id, item.file);
            } catch (err) {
              console.error("Photo upload error:", err);
            }
          }
        }

        // Add any pending blocked dates
        if (pendingBlockedDates.length > 0) {
          for (const b of pendingBlockedDates) {
            try {
              await addBlockedDate(created.id, b);
            } catch (err) {
              console.error("Blocked date error:", err);
            }
          }
        }

        toast.success("Room & Tariff created successfully.");
        router.push("/admin/rooms");
      }
    } catch (error) {
      setServerError(getAdminErrorMessage(error));
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {serverError ? <Notice tone="error">{serverError}</Notice> : null}

        {/* Section 1: Basics with Room Type Dropdown */}
        <section className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <h2 className="text-lg font-semibold text-primary-900">Room Basics</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="room-type-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Room Type <span className="text-danger-600">*</span>
              </label>
              <select
                id="room-type-select"
                value={currentNameEn || ""}
                onChange={handleRoomTypeChange}
                disabled={loadingRoomTypes}
                className="min-h-11 w-full rounded-xl border border-line bg-surface/40 px-3.5 text-sm text-ink transition-all focus:border-accent-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-300/30"
              >
                <option value="">
                  {loadingRoomTypes ? "Loading room types..." : "-- Select Room Type --"}
                </option>
                {roomTypes.map((t) => (
                  <option key={t.id} value={t.nameEn}>
                    {t.nameEn} {t.nameTa ? `(${t.nameTa})` : ""} {t.isAc ? "· A/C" : "· Non-A/C"}
                  </option>
                ))}
                {currentNameEn && !roomTypes.some((t) => t.nameEn === currentNameEn) ? (
                  <option value={currentNameEn}>{currentNameEn} (Custom)</option>
                ) : null}
              </select>
              {errors.nameEn?.message ? (
                <p className="mt-1 text-xs text-danger-600">{errors.nameEn.message}</p>
              ) : null}

              {/* Add Room Type Below Dropdown */}
              <div className="mt-2.5">
                {!showAddType ? (
                  <button
                    type="button"
                    onClick={() => setShowAddType(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 hover:text-accent-800 hover:underline transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    + Add new room type
                  </button>
                ) : (
                  <div className="rounded-xl border border-accent-300/60 bg-accent-50/40 p-4 mt-2 space-y-3.5 shadow-sm">
                    <div className="flex items-center justify-between border-b border-accent-200/60 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-900">
                        <Sparkles className="h-3.5 w-3.5 text-accent-600" />
                        Add New Room Type to Database
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddType(false)}
                        className="text-muted hover:text-ink text-xs font-medium"
                      >
                        ✕ Close
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink">
                          Room Type Name (English) <span className="text-danger-600">*</span>
                        </label>
                        <input
                          type="text"
                          value={newTypeNameEn}
                          onChange={(e) => setNewTypeNameEn(e.target.value)}
                          placeholder="e.g. Deluxe Suite Room"
                          className="min-h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink">
                          Room Type Name (Tamil)
                        </label>
                        <input
                          type="text"
                          lang="ta"
                          value={newTypeNameTa}
                          onChange={(e) => setNewTypeNameTa(e.target.value)}
                          placeholder="e.g. டீலக்ஸ் சூட் அறை"
                          className="min-h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-400"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 pt-1">
                      <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTypeIsAc}
                          onChange={(e) => setNewTypeIsAc(e.target.checked)}
                          className="h-4 w-4 rounded border-line text-accent-600 focus:ring-accent-500"
                        />
                        This is an A/C room type
                      </label>

                      <div className="flex items-center gap-2 text-xs font-medium text-ink">
                        <span>Default Occupancy:</span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={newTypeOccupancy}
                          onChange={(e) => setNewTypeOccupancy(Number(e.target.value) || 2)}
                          className="w-16 rounded-md border border-line bg-white px-2 py-1 text-center text-xs font-semibold"
                        />
                        <span>guests</span>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1 border-t border-accent-200/60">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowAddType(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        loading={addingType}
                        onClick={handleCreateRoomType}
                      >
                        Save Room Type
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <Input
                name="nameTa"
                label="Room Type (Tamil)"
                lang="ta"
                error={errors.nameTa?.message}
                {...register("nameTa")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="slug"
              label="Web address part (slug)"
              hint="Letters, numbers and hyphens. Auto-generated if left blank."
              error={errors.slug?.message}
              {...register("slug")}
            />
            <Input
              name="maxOccupancy"
              type="number"
              min={1}
              max={20}
              label="Maximum guests"
              required
              error={errors.maxOccupancy?.message}
              {...register("maxOccupancy")}
            />
          </div>

          <div className="space-y-3 pt-1">
            <div className="border-b border-line/60 pb-2">
              <label className="text-sm font-semibold text-primary-900">
                Room Inventory & Physical Room Units
              </label>
              <p className="text-xs text-muted">
                Each room category requires an exact 1-to-1 match between Total Units and Physical Room Numbers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <Input
                type="number"
                name="totalUnits"
                label="Total Units (Fixed Room Count)"
                hint="How many rooms of this category exist (e.g. 5)"
                min={1}
                max={500}
                required
                error={errors.totalUnits?.message}
                {...register("totalUnits")}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-800">
                    Physical Room Numbers ({currentTotalUnits || 0} required) <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoSuggestNumbers}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 px-2 py-0.5 rounded border border-primary-200 transition-colors cursor-pointer"
                      title="Automatically suggest available room numbers that aren't taken"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Auto-suggest</span>
                    </button>
                    {rawRoomNumbers && (
                      <button
                        type="button"
                        onClick={() => setValue("roomNumbers", "", { shouldValidate: true })}
                        className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <Input
                  name="roomNumbers"
                  placeholder={dynamicPlaceholder}
                  hint={`Enter exactly ${currentTotalUnits || 1} room number${currentTotalUnits === 1 ? "" : "s"} separated by commas (e.g., 401, 402, 403).`}
                  required
                  error={errors.roomNumbers?.message}
                  {...register("roomNumbers")}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="font-semibold text-slate-500">
                    Entered: {parsedUnitsList.length} of {currentTotalUnits || 0}
                  </span>
                  {currentTotalUnits > 0 && parsedUnitsList.length === currentTotalUnits ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      ✓ Exactly {currentTotalUnits} room numbers match
                    </span>
                  ) : parsedUnitsList.length > currentTotalUnits ? (
                    <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded border border-rose-200">
                      ⚠ {parsedUnitsList.length - currentTotalUnits} excess room numbers! Only {currentTotalUnits} allowed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                      {currentTotalUnits - parsedUnitsList.length} more room number{currentTotalUnits - parsedUnitsList.length === 1 ? "" : "s"} needed
                    </span>
                  )}
                </div>

                {parsedUnitsList.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {parsedUnitsList.map((num, idx) => {
                      const isExcess = idx >= currentTotalUnits;
                      const conflictRoom = allocatedRoomsMap[num.toLowerCase()];
                      const isDuplicateInList =
                        parsedUnitsList.filter((x) => x.toLowerCase() === num.toLowerCase()).length > 1;

                      return (
                        <span
                          key={`unit-chip-${num}-${idx}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono font-medium border ${
                            conflictRoom
                              ? "bg-rose-100 text-rose-900 border-rose-300 font-bold"
                              : isDuplicateInList
                              ? "bg-rose-50 text-rose-800 border-rose-300 font-bold"
                              : isExcess
                              ? "bg-amber-100 text-amber-800 border-amber-300 line-through"
                              : "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold"
                          }`}
                          title={
                            conflictRoom
                              ? `Room ${num} is already allocated to "${conflictRoom}". Physical room numbers must be unique.`
                              : isDuplicateInList
                              ? `Duplicate room number: ${num}`
                              : isExcess
                              ? `Exceeds the limit of ${currentTotalUnits} units`
                              : `Room ${num} (Valid & Available)`
                          }
                        >
                          {conflictRoom || isDuplicateInList ? "⚠" : isExcess ? "✕" : "✓"} Room {num}
                          {conflictRoom && (
                            <span className="text-[10px] font-sans font-normal text-rose-700">
                              (in {conflictRoom})
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                ) : null}

                {/* Lodge room directory summary */}
                {Object.keys(allocatedRoomsMap).length > 0 && (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-700">Allocated in other categories: </span>
                    {Array.from(new Set(Object.values(allocatedRoomsMap))).map((rName, i) => {
                      const nums = Object.entries(allocatedRoomsMap)
                        .filter(([_, name]) => name === rName)
                        .map(([n]) => n)
                        .sort((a, b) => Number(a) - Number(b));
                      return (
                        <span key={`alloc-summary-${i}`} className="inline-block mr-2">
                          <strong className="text-slate-800">{rName}:</strong> {nums.join(", ")}
                          {i < Array.from(new Set(Object.values(allocatedRoomsMap))).length - 1 ? " ·" : ""}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <Checkbox name="isAc" label="This is an A/C room" {...register("isAc")} />
            <Checkbox
              name="isActive"
              label="Active (visible and bookable)"
              {...register("isActive")}
            />
          </div>
        </section>

        {/* Section 2: Merged Tariff & Pricing Section */}
        <section className="space-y-4 rounded-[var(--radius-card)] border-2 border-accent-200/70 bg-gradient-to-br from-white via-white to-accent-50/20 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent-200/60 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/15 text-accent-700">
                <IndianRupee className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-primary-900">Tariff & Pricing</h2>
                <p className="text-xs text-muted">
                  Room rate per night, applicable GST, and seasonal tariff schedules.
                </p>
              </div>
            </div>

            {isEdit ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenAddSeasonal}
                className="gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Seasonal / Peak Rate
              </Button>
            ) : null}
          </div>

          {/* Core Tariff Inputs */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="starting-price-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Base Tariff / Night (₹) <span className="text-danger-600">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-semibold text-accent-700">
                  ₹
                </span>
                <input
                  id="starting-price-input"
                  type="number"
                  step="1"
                  min="1"
                  placeholder="e.g. 1300"
                  className="min-h-11 w-full rounded-xl border border-line bg-white pl-8 pr-3 text-base font-semibold text-ink transition-colors focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-300/30"
                  {...register("startingPrice")}
                />
              </div>
              {errors.startingPrice?.message ? (
                <p className="mt-1 text-xs text-danger-600">{errors.startingPrice.message}</p>
              ) : (
                <p className="mt-1 text-xs text-muted">
                  Default room rate displayed in availability search & booking.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tax-percent-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Applicable GST / Tax (%)
              </label>
              <div className="relative">
                <input
                  id="tax-percent-input"
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  placeholder="e.g. 12"
                  className="min-h-11 w-full rounded-xl border border-line bg-white px-3.5 pr-8 text-sm text-ink transition-colors focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-300/30"
                  {...register("taxPercent")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-muted">
                  %
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                Leave empty or 0 if tax is included or exempt.
              </p>
            </div>

            <div>
              <Input
                name="planName"
                label="Rate Plan Name"
                placeholder="e.g. Standard Rate"
                hint="Displayed to guests on vouchers and breakdown."
                error={errors.planName?.message}
                {...register("planName")}
              />
            </div>
          </div>

          {/* Seasonal / Special Tariffs (Visible for Existing Rooms) */}
          {isEdit ? (
            <div className="mt-4 rounded-xl border border-line bg-surface/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-accent-700" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary-900">
                    Active & Seasonal Tariff Plans for this Room
                  </span>
                </div>
                {loadingTariffs ? (
                  <span className="text-xs text-muted">Loading tariffs...</span>
                ) : null}
              </div>

              {/* Inline Add / Edit Seasonal Tariff Card */}
              {showSeasonalCard ? (
                <div className="rounded-xl border border-accent-300 bg-white p-4 shadow-md space-y-3 transition-all animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <span className="text-sm font-semibold text-primary-900">
                      {editingTariffId ? "Edit Seasonal Tariff" : "Add Seasonal / Peak Rate"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSeasonalCard(false)}
                      className="text-muted hover:text-ink text-xs font-medium"
                    >
                      ✕ Cancel
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        Plan Name <span className="text-danger-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={seasonalForm.planName}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, planName: e.target.value }))
                        }
                        placeholder="e.g. Festival Peak Rate"
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        Rate / Night (₹) <span className="text-danger-600">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={seasonalForm.baseRate}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, baseRate: e.target.value }))
                        }
                        placeholder="e.g. 1600"
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm font-semibold text-primary-900"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        Season Tag
                      </label>
                      <input
                        type="text"
                        value={seasonalForm.season}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, season: e.target.value }))
                        }
                        placeholder="e.g. Festival / Peak / Weekend"
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        Start Date <span className="text-danger-600">*</span>
                      </label>
                      <input
                        type="date"
                        value={seasonalForm.startDate}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, startDate: e.target.value }))
                        }
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        End Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={seasonalForm.endDate}
                        min={seasonalForm.startDate}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, endDate: e.target.value }))
                        }
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink">
                        GST / Tax (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={seasonalForm.taxPercent}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, taxPercent: e.target.value }))
                        }
                        placeholder="e.g. 12"
                        className="min-h-10 w-full rounded-lg border border-line px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-line">
                    <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={seasonalForm.isActive}
                        onChange={(e) =>
                          setSeasonalForm((prev) => ({ ...prev, isActive: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-line text-accent-600"
                      />
                      Active for bookings in this date window
                    </label>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowSeasonalCard(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        loading={savingSeasonal}
                        onClick={handleSaveSeasonal}
                      >
                        Save Seasonal Tariff
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Tariffs Table */}
              {roomTariffs.length === 0 ? (
                <p className="text-xs text-muted py-2">
                  No separate seasonal tariffs. The base tariff of{" "}
                  <strong>{formatINR(currentStartingPrice) || "₹0"}</strong> applies all year round.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-line bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-surface/60 font-semibold text-muted uppercase tracking-wider">
                      <tr>
                        <th className="px-3.5 py-2.5">Plan / Season</th>
                        <th className="px-3.5 py-2.5">Rate / Night</th>
                        <th className="px-3.5 py-2.5">Effective Dates</th>
                        <th className="px-3.5 py-2.5">GST %</th>
                        <th className="px-3.5 py-2.5">Status</th>
                        <th className="px-3.5 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {roomTariffs.map((t) => {
                        const isRegular =
                          !t.endDate && (t.season === "Regular" || !t.season);
                        return (
                          <tr key={t.id} className="hover:bg-surface/30">
                            <td className="px-3.5 py-2.5 font-medium text-ink">
                              <div className="flex items-center gap-1.5">
                                <span>{t.planName || "Tariff"}</span>
                                {t.season ? (
                                  <span className="rounded-md bg-accent-50 px-1.5 py-0.5 text-[10px] font-semibold text-accent-800 border border-accent-200">
                                    {t.season}
                                  </span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-primary-900">
                              {formatINR(t.baseRate)}
                            </td>
                            <td className="px-3.5 py-2.5 text-muted">
                              {isRegular ? (
                                <span className="text-ink font-medium">All Year / Base</span>
                              ) : (
                                <span>
                                  {formatDate(t.startDate)} →{" "}
                                  {t.endDate ? formatDate(t.endDate) : "Ongoing"}
                                </span>
                              )}
                            </td>
                            <td className="px-3.5 py-2.5 text-muted">
                              {t.taxPercent != null ? `${t.taxPercent}%` : "0%"}
                            </td>
                            <td className="px-3.5 py-2.5">
                              <StatusBadge tone={t.isActive ? "green" : "gray"}>
                                {t.isActive ? "Active" : "Inactive"}
                              </StatusBadge>
                            </td>
                            <td className="px-3.5 py-2.5 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditSeasonal(t)}
                                  className="rounded p-1 text-muted hover:bg-surface hover:text-ink"
                                  title="Edit tariff"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                {!isRegular ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSeasonal(t.id)}
                                    className="rounded p-1 text-muted hover:bg-danger-50 hover:text-danger-600"
                                    title="Delete seasonal tariff"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted pt-1">
              ℹ️ After creating this room, you can also schedule custom peak/seasonal rate
              windows directly here.
            </p>
          )}
        </section>

        {/* Section: Merged Special Offer & Promotion */}
        <section className="space-y-4 rounded-[var(--radius-card)] border-2 border-amber-300/70 bg-gradient-to-br from-white via-white to-amber-50/20 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/60 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C6A052] to-[#E3C78A] text-primary-950 shadow-xs">
                <BadgePercent className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-primary-950 font-serif">Special Offer &amp; Promotion</h2>
                <p className="text-xs text-muted">
                  Configure promotional discounts, festival deals, or special packages for this room.
                </p>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 border border-amber-200 hover:bg-amber-100 transition-colors">
              <input
                type="checkbox"
                checked={offerState.hasOffer}
                onChange={(e) => {
                  setOfferState((s) => ({ ...s, hasOffer: e.target.checked }));
                  if (!e.target.checked) setOfferErrors({});
                }}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <span className="text-xs font-bold text-amber-950">
                {offerState.hasOffer ? "Offer Active on this Room" : "Enable Room Offer"}
              </span>
            </label>
          </div>

          {offerState.hasOffer ? (
            <div className="space-y-4 pt-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Offer Title (English)"
                  required
                  error={offerErrors.titleEn}
                  placeholder="e.g. Monsoon Special 15% Off, Festive Deal"
                  value={offerState.titleEn}
                  onChange={(e) => {
                    setOfferState((s) => ({ ...s, titleEn: e.target.value }));
                    if (offerErrors.titleEn) setOfferErrors((errs) => ({ ...errs, titleEn: "" }));
                  }}
                />
                <Input
                  label="Offer Title (Tamil)"
                  lang="ta"
                  placeholder="e.g. பருவமழை சிறப்பு சலுகை"
                  value={offerState.titleTa}
                  onChange={(e) => setOfferState((s) => ({ ...s, titleTa: e.target.value }))}
                />
              </div>

              {/* Automatic Customer Price Calculation based on Discount % */}
              <div className="rounded-xl border border-amber-200/70 bg-white p-4 shadow-2xs">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <Input
                      label="Discount Percentage (%)"
                      type="number"
                      required
                      min={1}
                      max={100}
                      step={1}
                      error={offerErrors.discountPercent}
                      value={offerState.discountPercent}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const val = raw === "" ? "" : Math.max(0, Math.min(100, Number(raw) || 0));
                        setOfferState((s) => ({ ...s, discountPercent: val }));
                        if (offerErrors.discountPercent) setOfferErrors((errs) => ({ ...errs, discountPercent: "" }));
                      }}
                      hint="Percentage discount applied to Base Tariff"
                    />
                  </div>

                  <div>
                    <Input
                      label="Customer Price (₹)"
                      type="number"
                      readOnly
                      value={calcPrice}
                      className="bg-emerald-50/60 font-mono font-bold text-emerald-800 border-emerald-300 cursor-not-allowed"
                      hint="Auto-calculated: Base Tariff − (Base Tariff × Discount% / 100)"
                    />
                  </div>

                  <div className="flex flex-col justify-center rounded-lg bg-surface/80 p-3 border border-line/60">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Live Rate Preview</span>
                    <div className="mt-1 flex items-baseline gap-2">
                      {calcPrice !== standardRate && standardRate > 0 ? (
                        <>
                          <span className="text-xs line-through text-muted">{formatINR(standardRate)}</span>
                          <span className="text-lg font-black text-emerald-700">{formatINR(calcPrice)}</span>
                          <span className="text-[11px] text-muted">/ night</span>
                        </>
                      ) : (
                        <span className="text-base font-bold text-primary-950">{formatINR(standardRate)} / night</span>
                      )}
                    </div>
                    {calcPrice < standardRate ? (
                      <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                        Guests save {formatINR(standardRate - calcPrice)} per night ({discountVal}% off)!
                      </p>
                    ) : (
                      <p className="mt-0.5 text-[11px] text-muted">
                        Enter discount percentage to calculate offer price
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="offerStartDate"
                  label="Valid From"
                  type="date"
                  required
                  error={offerErrors.startDate}
                  value={offerState.startDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setOfferState((s) => ({ ...s, startDate: val }));
                    setOfferErrors((prev) => {
                      const updated = { ...prev };
                      if (!val) {
                        updated.startDate = "Valid From date is required.";
                      } else {
                        delete updated.startDate;
                      }
                      if (offerState.endDate) {
                        if (val && offerState.endDate < val) {
                          updated.endDate = "Valid Until date cannot be earlier than Valid From date.";
                        } else if (updated.endDate?.includes("earlier")) {
                          delete updated.endDate;
                        }
                      }
                      return updated;
                    });
                  }}
                />
                <Input
                  name="offerEndDate"
                  label="Valid Until"
                  type="date"
                  required
                  min={offerState.startDate || undefined}
                  error={offerErrors.endDate}
                  value={offerState.endDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setOfferState((s) => ({ ...s, endDate: val }));
                    setOfferErrors((prev) => {
                      const updated = { ...prev };
                      if (!val) {
                        updated.endDate = "Valid Until date is required.";
                      } else if (offerState.startDate && val < offerState.startDate) {
                        updated.endDate = "Valid Until date cannot be earlier than Valid From date.";
                      } else {
                        delete updated.endDate;
                      }
                      return updated;
                    });
                  }}
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  label="Published (Visible on website and room listing while dates are valid)"
                  checked={offerState.isPublished}
                  onChange={(e) => setOfferState((s) => ({ ...s, isPublished: e.target.checked }))}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted italic">
              No special offer enabled for this room. Guests book at standard tariffs.
            </p>
          )}
        </section>

        {/* Section 3: Descriptions */}
        <section className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-primary-900">Descriptions</h2>
          <Notice tone="info">
            Only write facts about the room. Leave a field empty if you are not sure – the
            website then simply hides it.
          </Notice>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="shortEn"
              label="Short description (English)"
              error={errors.shortEn?.message}
              {...register("shortEn")}
            />
            <Input
              name="shortTa"
              label="Short description (Tamil)"
              lang="ta"
              error={errors.shortTa?.message}
              {...register("shortTa")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              name="descEn"
              label="Full description (English)"
              rows={4}
              error={errors.descEn?.message}
              {...register("descEn")}
            />
            <Textarea
              name="descTa"
              label="Full description (Tamil)"
              lang="ta"
              rows={4}
              error={errors.descTa?.message}
              {...register("descTa")}
            />
          </div>
        </section>

        {/* Section 4: Facilities */}
        <section className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-primary-900">Facilities</h2>
            <Button variant="outline" size="sm" onClick={() => append({ en: "", ta: "" })}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add facility
            </Button>
          </div>
          {fields.length === 0 ? (
            <p className="text-sm text-muted">No facilities added yet.</p>
          ) : null}
          {fields.map((field, index) => (
            <div key={field.id} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input
                name={`amenities.${index}.en`}
                label={index === 0 ? "Facility (English)" : undefined}
                aria-label="Facility (English)"
                {...register(`amenities.${index}.en`)}
              />
              <Input
                name={`amenities.${index}.ta`}
                label={index === 0 ? "Facility (Tamil)" : undefined}
                aria-label="Facility (Tamil)"
                lang="ta"
                {...register(`amenities.${index}.ta`)}
              />
              <Button
                variant="ghost"
                onClick={() => remove(index)}
                aria-label="Remove facility"
              >
                <Trash2 className="h-4 w-4 text-danger-600" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </section>

        {/* Section 5: Photos Card */}
        <section className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm">
          <ImageUploader
            images={images}
            onChange={setImages}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            onReorder={handleImageReorder}
            label="Photos"
          />
        </section>

        {/* Section 6: Blocked Dates Card */}
        <BlockedDates
          roomId={room?.id}
          roomNumbers={Array.from(new Set(parsedUnitsList))}
          pendingItems={pendingBlockedDates}
          onAddPending={(item) =>
            setPendingBlockedDates((prev) =>
              Array.isArray(item) ? [...prev, ...item] : [...prev, item]
            )
          }
          onRemovePending={(idx) =>
            setPendingBlockedDates((prev) => prev.filter((_, i) => i !== idx))
          }
        />

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" size="lg" loading={isSubmitting}>
            {isEdit ? "Save changes & Tariffs" : "Create room & Set Tariff"}
          </Button>
          <LinkButton plain href="/admin/rooms" variant="outline" size="lg">
            Back to rooms
          </LinkButton>
        </div>
      </form>
    </div>
  );
}
