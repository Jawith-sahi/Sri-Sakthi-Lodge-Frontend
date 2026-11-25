import { LuxuryLoader } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LuxuryLoader label="Loading booking details..." subtitle="Connecting with lodge reservation server" />
    </div>
  );
}

