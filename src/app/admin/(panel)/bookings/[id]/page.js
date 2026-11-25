import { BookingDetail } from "@/components/admin/bookings/BookingDetail";

export const metadata = { title: "Booking" };

export default async function AdminBookingPage({ params }) {
  const { id } = await params;
  const safeId = id === "edit" || id === "detail" ? undefined : id;
  return <BookingDetail id={safeId} />;
}
