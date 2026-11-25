import { LuxuryLoader } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <LuxuryLoader label="Retrieving guest reservation..." subtitle="Please wait while we fetch your booking status" />
    </div>
  );
}

