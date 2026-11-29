"use client";

import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Car, Coffee, Mail, MapPin, MessageCircle, Phone, Plus, Trash2, Wifi } from "lucide-react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";
import { SingleImageInput } from "@/components/ui/SingleImageInput";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, Notice } from "@/components/ui/States";
import { adminGetContent, adminPublishContent, adminSaveContent } from "@/lib/api/content.api";
import { getAdminErrorMessage } from "@/lib/api/errors";

const POLICY_FIELDS = [
  { key: "lodge", label: "Lodge policies (General rules, check-in & stay guidelines)" },
  { key: "cancellation", label: "Cancellation policy" },
  { key: "terms", label: "Terms and conditions" },
  { key: "privacy", label: "Privacy policy" },
];

function toForm(c = {}) {
  return {
    aboutEn: c.about?.en || "",
    aboutTa: c.about?.ta || "",
    aboutImageUrl: c.aboutImageUrl || "",
    heroImageUrl: c.heroImageUrl || "",
    announcementActive: Boolean(c.announcement?.active),
    announcementEn: c.announcement?.text?.en || "",
    announcementTa: c.announcement?.text?.ta || "",
    faq: (c.faq || []).map((f) => ({ qEn: f.q?.en || "", qTa: f.q?.ta || "", aEn: f.a?.en || "", aTa: f.a?.ta || "" })),
    policies: Object.fromEntries(POLICY_FIELDS.map(({ key }) => [key, { en: c.policies?.[key]?.en || "", ta: c.policies?.[key]?.ta || "" }])),

    // Contact Information (Footer, Contact Page & Quick Action Buttons)
    contactPhones: (c.contact?.phones && c.contact.phones.length > 0)
      ? c.contact.phones.map((p) => ({ name: p.name || "", digits: p.digits || "", primary: Boolean(p.primary) }))
      : [
          { name: "Raja", digits: "7200074204", primary: true },
          { name: "M. Radhakrishnan", digits: "9489355450", primary: false },
        ],
    contactEmail: c.contact?.email ?? "contactsslodge@gmail.com",
    contactWhatsapp: c.contact?.whatsappNumber ?? "9497579047",
    contactMapsUrl: c.contact?.mapsUrl ?? "https://www.google.com/maps?ll=8.15175,77.33625&z=17&t=h&hl=en&gl=IN&mapclient=embed",
    addressLine1: c.contact?.address?.line1 ?? "Friday Market Junction, towards kurunthancodu Road",
    addressDistrict: c.contact?.address?.district ?? "Kanyakumari District",
    addressState: c.contact?.address?.state ?? "Tamil Nadu",
    addressPostalCode: c.contact?.address?.postalCode ?? "629203",

    // Facilities & Amenities
    breakfastActive: c.facilities?.breakfast?.active ?? true,
    breakfastTitleEn: c.facilities?.breakfast?.title?.en || "Complimentary breakfast",
    breakfastTitleTa: c.facilities?.breakfast?.title?.ta || "இலவச காலை உணவு",
    breakfastDescEn: c.facilities?.breakfast?.description?.en || "Breakfast is served 8:00 – 10:00 AM. Please confirm with the lodge when booking.",
    breakfastDescTa: c.facilities?.breakfast?.description?.ta || "காலை உணவு காலை 8:00 – 10:00 மணி வரை. முன்பதிவின் போது லாட்ஜிடம் உறுதி செய்து கொள்ளவும்.",

    wifiActive: c.facilities?.wifi?.active ?? true,
    wifiTitleEn: c.facilities?.wifi?.title?.en || "Wi-Fi",
    wifiTitleTa: c.facilities?.wifi?.title?.ta || "இலவச வை-பை",
    wifiDescEn: c.facilities?.wifi?.description?.en || "Wi-Fi is available for guests.",
    wifiDescTa: c.facilities?.wifi?.description?.ta || "விருந்தினர்களுக்கு வை-பை வசதி உள்ளது.",

    parkingActive: c.facilities?.parking?.active ?? true,
    parkingTitleEn: c.facilities?.parking?.title?.en || "Car parking opposite the lodge",
    parkingTitleTa: c.facilities?.parking?.title?.ta || "லாட்ஜுக்கு எதிரே கார் பார்க்கிங்",
    parkingDescEn: c.facilities?.parking?.description?.en || "Car parking is available opposite the lodge, about 200 m away (not inside the property).",
    parkingDescTa: c.facilities?.parking?.description?.ta || "லாட்ஜுக்கு எதிரே சுமார் 200 மீட்டர் தொலைவில் கார் பார்க்கிங் வசதி உள்ளது (சொத்தின் உள்ளே இல்லை).",

    customFacilities: (c.facilities?.custom || []).map((f) => ({
      titleEn: f.title?.en || "",
      titleTa: f.title?.ta || "",
      descEn: f.description?.en || "",
      descTa: f.description?.ta || "",
      icon: f.icon || "Check",
    })),
  };
}

function fromForm(v) {
  const facilities = {
    breakfast: {
      active: Boolean(v.breakfastActive),
      title: { en: v.breakfastTitleEn?.trim() || "Complimentary breakfast", ta: v.breakfastTitleTa?.trim() || "இலவச காலை உணவு" },
      description: { en: v.breakfastDescEn?.trim() || "", ta: v.breakfastDescTa?.trim() || "" },
    },
    wifi: {
      active: Boolean(v.wifiActive),
      title: { en: v.wifiTitleEn?.trim() || "Wi-Fi", ta: v.wifiTitleTa?.trim() || "இலவச வை-பை" },
      description: { en: v.wifiDescEn?.trim() || "", ta: v.wifiDescTa?.trim() || "" },
    },
    parking: {
      active: Boolean(v.parkingActive),
      title: { en: v.parkingTitleEn?.trim() || "Car parking opposite the lodge", ta: v.parkingTitleTa?.trim() || "லாட்ஜுக்கு எதிரே கார் பார்க்கிங்" },
      description: { en: v.parkingDescEn?.trim() || "", ta: v.parkingDescTa?.trim() || "" },
    },
    custom: (v.customFacilities || [])
      .filter((f) => f.titleEn?.trim())
      .map((f) => ({
        title: { en: f.titleEn.trim(), ta: f.titleTa?.trim() || "" },
        description: { en: f.descEn?.trim() || "", ta: f.descTa?.trim() || "" },
        icon: f.icon || "Check",
      })),
  };

  const amenities = [];
  if (facilities.wifi.active) {
    amenities.push({
      key: "wifi",
      icon: "Wifi",
      label: facilities.wifi.title,
      description: facilities.wifi.description,
      active: true,
    });
  }
  if (facilities.parking.active) {
    amenities.push({
      key: "parking",
      icon: "Car",
      label: facilities.parking.title,
      description: facilities.parking.description,
      active: true,
    });
  }
  if (facilities.breakfast.active) {
    amenities.push({
      key: "breakfast",
      icon: "Coffee",
      label: facilities.breakfast.title,
      description: facilities.breakfast.description,
      active: true,
    });
  }
  for (const c of facilities.custom) {
    amenities.push({
      icon: c.icon || "Check",
      label: c.title,
      description: c.description,
      active: true,
    });
  }

  const contact = {
    phones: (v.contactPhones || [])
      .filter((p) => p.digits?.trim())
      .map((p) => ({
        name: p.name?.trim() || "",
        digits: p.digits?.replace(/\D/g, "") || "",
        primary: Boolean(p.primary),
      })),
    email: v.contactEmail?.trim() || "",
    whatsappNumber: v.contactWhatsapp?.replace(/\D/g, "") || "",
    mapsUrl: v.contactMapsUrl?.trim() || "",
    address: {
      line1: v.addressLine1?.trim() || "",
      district: v.addressDistrict?.trim() || "",
      state: v.addressState?.trim() || "",
      postalCode: v.addressPostalCode?.trim() || "",
    },
  };

  return {
    about: { en: v.aboutEn, ta: v.aboutTa },
    aboutImageUrl: v.aboutImageUrl,
    heroImageUrl: v.heroImageUrl,
    announcement: { active: v.announcementActive, text: { en: v.announcementEn, ta: v.announcementTa } },
    faq: v.faq
      .filter((f) => f.qEn.trim() && f.aEn.trim())
      .map((f) => ({ q: { en: f.qEn.trim(), ta: f.qTa.trim() }, a: { en: f.aEn.trim(), ta: f.aTa.trim() } })),
    policies: v.policies,
    facilities,
    amenities,
    contact,
  };
}

function Block({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-[#C6A052]/15 bg-white dark:bg-[#101C30] p-6 shadow-sm">
      <h2 className="font-serif text-xl font-bold text-primary-900">{title}</h2>
      {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function ContentEditor() {
  const [state, setState] = useState({ loading: true, error: null });
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, control, formState: { isDirty } } = useForm({ defaultValues: toForm() });
  const faq = useFieldArray({ control, name: "faq" });
  const customFacilities = useFieldArray({ control, name: "customFacilities" });
  const contactPhones = useFieldArray({ control, name: "contactPhones" });

  const load = () => {
    setState({ loading: true, error: null });
    adminGetContent()
      .then((c) => {
        reset(toForm(c));
        setState({ loading: false, error: null });
      })
      .catch((e) => setState({ loading: false, error: getAdminErrorMessage(e) }));
  };

  useEffect(() => {
    let alive = true;
    adminGetContent()
      .then((c) => {
        if (!alive) return;
        reset(toForm(c));
        setState({ loading: false, error: null });
      })
      .catch((e) => alive && setState({ loading: false, error: getAdminErrorMessage(e) }));
    return () => {
      alive = false;
    };
  }, [reset]);

  const save = handleSubmit(async (v) => {
    setSaving(true);
    try {
      await adminSaveContent(fromForm(v));
      reset(v);
      setSaved(true);
      toast.success("Draft saved. It is not on the website until you publish.");
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setSaving(false);
    }
  });

  const publish = async () => {
    setPublishing(true);
    try {
      if (isDirty) {
        await handleSubmit(async (v) => {
          await adminSaveContent(fromForm(v));
          reset(v);
        })();
      }
      await adminPublishContent();
      setSaved(false);
      toast.success("Published. The website now shows this content.");
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setPublishing(false);
    }
  };

  if (state.loading) {
    return (
      <div>
        <AdminPageHeader title="Website content" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (state.error) return <ErrorState title="Could not load content" body={state.error} action={<Button variant="outline" onClick={load}>Try again</Button>} />;

  return (
    <form onSubmit={save} noValidate>
      <AdminPageHeader
        title="Website content"
        description="Text and pictures shown on the public website. Anything left empty uses the built-in wording."
        actions={
          <>
            <Button type="submit" variant="outline" loading={saving} disabled={!isDirty}>Save draft</Button>
            <Button type="button" onClick={publish} loading={publishing}>Publish</Button>
          </>
        }
      />
      {isDirty ? <Notice tone="warning" className="mb-4">You have unsaved changes. Save the draft or click Publish directly to update the live site.</Notice> : null}

      <div className="space-y-6">
        {/* Announcement banner hidden through comment
        <Block title="Announcement banner" description="A short notice shown at the top of every page while it is switched on.">
          <Checkbox name="announcementActive" label="Show the banner" {...register("announcementActive")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input name="announcementEn" label="Text (English)" maxLength={200} {...register("announcementEn")} />
            <Input name="announcementTa" label="Text (Tamil)" lang="ta" maxLength={200} {...register("announcementTa")} />
          </div>
        </Block>
        */}

        <Block title="Pictures">
          <div className="grid gap-4 sm:grid-cols-2">
            <SingleImageInput label="Home page main picture" value={watch("heroImageUrl")} onChange={(u) => setValue("heroImageUrl", u, { shouldDirty: true })} hint="Wide photo of the lodge. JPG, PNG or WebP up to 5 MB." />
            <SingleImageInput label="About picture" value={watch("aboutImageUrl")} onChange={(u) => setValue("aboutImageUrl", u, { shouldDirty: true })} />
          </div>
        </Block>

        <Block title="About the lodge" description="Only write facts the lodge has confirmed.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea name="aboutEn" label="English" rows={6} {...register("aboutEn")} />
            <Textarea name="aboutTa" label="Tamil" lang="ta" rows={6} {...register("aboutTa")} />
          </div>
        </Block>

        <Block
          title="Facilities & Amenities"
          description="Control the facility cards shown under Facilities on the Home and About pages. Enable or disable cards, and customize the titles and timing/descriptions in English and Tamil."
        >
          {/* Complimentary Breakfast Card */}
          <div className="rounded-xl border border-[#C6A052]/40 bg-[#FAF7F2] dark:bg-[#12233e] p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  <Coffee className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary-950 dark:text-white flex items-center gap-2">
                    Complimentary Breakfast
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C6A052]/20 text-[#8C6D32] dark:text-[#E4C987]">
                      Featured Facility
                    </span>
                  </h3>
                  <p className="text-xs text-muted">
                    Toggle visibility on Home & About pages, or adjust serving hours (e.g. 8:00 – 10:00 AM)
                  </p>
                </div>
              </div>
              <Checkbox
                name="breakfastActive"
                label="Show on Website"
                {...register("breakfastActive")}
              />
            </div>

            {watch("breakfastActive") && (
              <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-[#C6A052]/20">
                <Input
                  name="breakfastTitleEn"
                  label="Title (English)"
                  placeholder="Complimentary breakfast"
                  {...register("breakfastTitleEn")}
                />
                <Input
                  name="breakfastTitleTa"
                  label="Title (Tamil)"
                  lang="ta"
                  placeholder="இலவச காலை உணவு"
                  {...register("breakfastTitleTa")}
                />
                <Textarea
                  name="breakfastDescEn"
                  label="Timings & Instructions (English)"
                  rows={2}
                  placeholder="Breakfast is served 8:00 – 10:00 AM. Please confirm with the lodge when booking."
                  {...register("breakfastDescEn")}
                />
                <Textarea
                  name="breakfastDescTa"
                  label="Timings & Instructions (Tamil)"
                  lang="ta"
                  rows={2}
                  placeholder="காலை உணவு காலை 8:00 – 10:00 மணி வரை. முன்பதிவின் போது லாட்ஜிடம் உறுதி செய்து கொள்ளவும்."
                  {...register("breakfastDescTa")}
                />
              </div>
            )}
          </div>

          {/* Wi-Fi Facility Card */}
          <div className="rounded-xl border border-line/80 bg-[#F5F7FB]/70 dark:bg-[#0d1b2e] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
                  <Wifi className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary-950 dark:text-white">Wi-Fi Facility</h3>
                  <p className="text-xs text-muted">High-speed guest Wi-Fi coverage across all rooms</p>
                </div>
              </div>
              <Checkbox
                name="wifiActive"
                label="Show on Website"
                {...register("wifiActive")}
              />
            </div>

            {watch("wifiActive") && (
              <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-line/60">
                <Input
                  name="wifiTitleEn"
                  label="Title (English)"
                  placeholder="Wi-Fi"
                  {...register("wifiTitleEn")}
                />
                <Input
                  name="wifiTitleTa"
                  label="Title (Tamil)"
                  lang="ta"
                  placeholder="இலவச வை-பை"
                  {...register("wifiTitleTa")}
                />
                <Textarea
                  name="wifiDescEn"
                  label="Description (English)"
                  rows={2}
                  placeholder="Wi-Fi is available for guests."
                  {...register("wifiDescEn")}
                />
                <Textarea
                  name="wifiDescTa"
                  label="Description (Tamil)"
                  lang="ta"
                  rows={2}
                  placeholder="விருந்தினர்களுக்கு வை-பை வசதி உள்ளது."
                  {...register("wifiDescTa")}
                />
              </div>
            )}
          </div>

          {/* Car Parking Facility Card */}
          <div className="rounded-xl border border-line/80 bg-[#F5F7FB]/70 dark:bg-[#0d1b2e] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  <Car className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary-950 dark:text-white">Car Parking Facility</h3>
                  <p className="text-xs text-muted">Parking guidelines and distance transparency</p>
                </div>
              </div>
              <Checkbox
                name="parkingActive"
                label="Show on Website"
                {...register("parkingActive")}
              />
            </div>

            {watch("parkingActive") && (
              <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-line/60">
                <Input
                  name="parkingTitleEn"
                  label="Title (English)"
                  placeholder="Car parking opposite the lodge"
                  {...register("parkingTitleEn")}
                />
                <Input
                  name="parkingTitleTa"
                  label="Title (Tamil)"
                  lang="ta"
                  placeholder="லாட்ஜுக்கு எதிரே கார் பார்க்கிங்"
                  {...register("parkingTitleTa")}
                />
                <Textarea
                  name="parkingDescEn"
                  label="Description (English)"
                  rows={2}
                  placeholder="Car parking is available opposite the lodge, about 200 m away (not inside the property)."
                  {...register("parkingDescEn")}
                />
                <Textarea
                  name="parkingDescTa"
                  label="Description (Tamil)"
                  lang="ta"
                  rows={2}
                  placeholder="லாட்ஜுக்கு எதிரே சுமார் 200 மீட்டர் தொலைவில் கார் பார்க்கிங் வசதி உள்ளது (சொத்தின் உள்ளே இல்லை)."
                  {...register("parkingDescTa")}
                />
              </div>
            )}
          </div>

          {/* Custom Facilities */}
          {customFacilities.fields.map((f, i) => (
            <div key={f.id} className="rounded-xl border border-line/80 p-4 bg-[#F5F7FB]/60 dark:bg-[#0d1b2e] space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-primary-900 dark:text-white">Additional Facility #{i + 1}</p>
                <Button type="button" variant="ghost" size="sm" onClick={() => customFacilities.remove(i)} aria-label={`Remove facility ${i + 1}`}>
                  <Trash2 className="h-4 w-4 text-danger-600" />
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input name={`customFacilities.${i}.titleEn`} label="Title (English)" {...register(`customFacilities.${i}.titleEn`)} />
                <Input name={`customFacilities.${i}.titleTa`} label="Title (Tamil)" lang="ta" {...register(`customFacilities.${i}.titleTa`)} />
                <Textarea name={`customFacilities.${i}.descEn`} label="Description (English)" rows={2} {...register(`customFacilities.${i}.descEn`)} />
                <Textarea name={`customFacilities.${i}.descTa`} label="Description (Tamil)" lang="ta" rows={2} {...register(`customFacilities.${i}.descTa`)} />
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => customFacilities.append({ titleEn: "", titleTa: "", descEn: "", descTa: "", icon: "Check" })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add another custom facility
          </Button>
        </Block>

        <Block
          title="Contact information"
          description="Manage phone numbers, email, WhatsApp, and lodge address shown dynamically across the footer, contact page, header and quick action buttons."
        >
          {/* Phone Numbers Management */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-primary-900 dark:text-white flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#C6A052]" /> Phone Numbers
              </label>
              <span className="text-xs text-muted">Primary phone is used on header 'Call Now' buttons</span>
            </div>

            {contactPhones.fields.map((f, i) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line/80 bg-[#F5F7FB]/70 dark:bg-[#0d1b2e] p-3.5"
              >
                <div className="flex-1 min-w-[140px]">
                  <Input
                    name={`contactPhones.${i}.name`}
                    label="Contact person / Label"
                    placeholder="e.g. Raja"
                    {...register(`contactPhones.${i}.name`)}
                  />
                </div>
                <div className="flex-1 min-w-[160px]">
                  <Input
                    name={`contactPhones.${i}.digits`}
                    label="10-digit mobile number"
                    placeholder="e.g. 7200074204"
                    maxLength={10}
                    {...register(`contactPhones.${i}.digits`)}
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Checkbox
                    name={`contactPhones.${i}.primary`}
                    label="Primary"
                    {...register(`contactPhones.${i}.primary`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => contactPhones.remove(i)}
                    aria-label={`Remove phone ${i + 1}`}
                  >
                    <Trash2 className="h-4 w-4 text-danger-600" />
                  </Button>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => contactPhones.append({ name: "", digits: "", primary: false })}
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Add another phone number
            </Button>
          </div>

          {/* Email & WhatsApp */}
          <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-line/60">
            <Input
              name="contactEmail"
              label="Email address"
              type="email"
              placeholder="contactsslodge@gmail.com"
              {...register("contactEmail")}
            />
            <Input
              name="contactWhatsapp"
              label="WhatsApp number"
              placeholder="e.g. 9497579047"
              hint="10-digit mobile or international format with 91"
              {...register("contactWhatsapp")}
            />
          </div>

          {/* Google Maps Directions URL */}
          <div className="pt-2">
            <Input
              name="contactMapsUrl"
              label="Google Maps directions link"
              placeholder="https://www.google.com/maps?..."
              hint="Link opened when visitors click 'Google Maps Directions' in footer or contact section"
              {...register("contactMapsUrl")}
            />
          </div>

          {/* Lodge Address */}
          <div className="pt-4 border-t border-line/60 space-y-3">
            <label className="text-sm font-semibold text-primary-900 dark:text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#C6A052]" /> Lodge Address
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  name="addressLine1"
                  label="Street / Landmark (Line 1)"
                  placeholder="Friday Market Junction, towards kurunthancodu Road"
                  {...register("addressLine1")}
                />
              </div>
              <Input
                name="addressDistrict"
                label="District"
                placeholder="Kanyakumari District"
                {...register("addressDistrict")}
              />
              <Input
                name="addressState"
                label="State"
                placeholder="Tamil Nadu"
                {...register("addressState")}
              />
              <Input
                name="addressPostalCode"
                label="Postal Code (PIN)"
                placeholder="629203"
                {...register("addressPostalCode")}
              />
            </div>
          </div>
        </Block>

        <Block title="Frequently asked questions" description="Questions with an English question and answer are shown on the website.">
          {faq.fields.length === 0 ? <p className="text-sm text-muted">No questions yet.</p> : null}
          {faq.fields.map((f, i) => (
            <div key={f.id} className="space-y-3 rounded-xl border border-[#C6A052]/15 p-4 bg-[#F5F7FB]/50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-primary-900">Question {i + 1}</p>
                <Button type="button" variant="ghost" size="sm" onClick={() => faq.remove(i)} aria-label={`Remove question ${i + 1}`}>
                  <Trash2 className="h-4 w-4 text-danger-600" aria-hidden="true" />
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input name={`faq.${i}.qEn`} label="Question (English)" {...register(`faq.${i}.qEn`)} />
                <Input name={`faq.${i}.qTa`} label="Question (Tamil)" lang="ta" {...register(`faq.${i}.qTa`)} />
                <Textarea name={`faq.${i}.aEn`} label="Answer (English)" rows={3} {...register(`faq.${i}.aEn`)} />
                <Textarea name={`faq.${i}.aTa`} label="Answer (Tamil)" lang="ta" rows={3} {...register(`faq.${i}.aTa`)} />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => faq.append({ qEn: "", qTa: "", aEn: "", aTa: "" })}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add a question
          </Button>
        </Block>

        <Block
          title="Policies"
          description="Manage all policies shown in the website footer and individual policy pages. If left empty, built-in defaults are displayed."
        >
          {POLICY_FIELDS.map(({ key, label }) => (
            <div key={key} className="rounded-xl border border-line/70 bg-[#FAF7F2]/50 dark:bg-[#12233e]/50 p-4 space-y-3">
              <h3 className="text-base font-bold text-primary-950 dark:text-white flex items-center justify-between">
                <span>{label}</span>
                <span className="text-xs font-mono font-normal text-muted lowercase">/{key === "lodge" ? "policies" : key === "cancellation" ? "cancellation-policy" : key === "terms" ? "terms-and-conditions" : "privacy-policy"}</span>
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Textarea
                  name={`policies.${key}.en`}
                  label="English text / guidelines"
                  rows={6}
                  placeholder={`Write the ${label.toLowerCase()} in English...`}
                  {...register(`policies.${key}.en`)}
                />
                <Textarea
                  name={`policies.${key}.ta`}
                  label="Tamil text / guidelines"
                  lang="ta"
                  rows={6}
                  placeholder={`${label} விதிகளை தமிழில் எழுதவும்...`}
                  {...register(`policies.${key}.ta`)}
                />
              </div>
            </div>
          ))}
        </Block>
      </div>
    </form>
  );
}
