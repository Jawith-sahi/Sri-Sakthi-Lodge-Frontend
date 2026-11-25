import { LuxuryLoader } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <LuxuryLoader label="Loading contact details..." subtitle="Connecting with lodge concierge desk" />
    </div>
  );
}

