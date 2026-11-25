import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/PageHeader";
import { Section } from "@/components/common/Section";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { FindBookingButton } from "@/components/ui/LuxuryButtons";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.booking" });
  return buildMetadata({ locale, path: "/booking", title: t("title"), description: t("description") });
}

export default async function BookingPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("booking");
  const tLookup = await getTranslations("booking.lookup");

  return (
    <>
      <PageHeader title={t("heading")} subtitle={t("intro")} />
      <Section>
        {/* useSearchParams() inside BookingFlow needs a Suspense boundary */}
        <Suspense fallback={<PageSkeleton />}>
          <BookingFlow />
        </Suspense>
        <div className="mt-10 flex justify-center">
          <FindBookingButton href="/booking/lookup">
            {tLookup("heading")}
          </FindBookingButton>
        </div>
      </Section>
    </>
  );
}
