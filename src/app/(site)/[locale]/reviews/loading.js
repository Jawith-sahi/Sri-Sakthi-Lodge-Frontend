import { LuxuryLoader } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <LuxuryLoader label="Loading guest reviews..." subtitle="Gathering verified experiences from our guests" />
    </div>
  );
}

