import { BookingDetail } from "@/components/admin/bookings/BookingDetail";

export const metadata = { title: "Booking Details" };

export default async function AdminBookingEditPage({ searchParams }) {
  const sp = searchParams ? await searchParams : {};
  const queryId = sp?.id || sp?.booking || sp?.ref || sp?.key;
  return <BookingDetail id={queryId} />;
}

