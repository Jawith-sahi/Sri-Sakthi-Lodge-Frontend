import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { RoomEditLoader } from "@/components/admin/rooms/RoomEditLoader";

export const metadata = { title: "Edit room" };

export default async function EditRoomPage({ searchParams }) {
  const sp = searchParams ? await searchParams : {};
  const queryId = sp?.id || sp?.key || sp?.room || sp?.edit || sp?.slug;
  return (
    <>
      <AdminPageHeader title="Edit room" />
      <RoomEditLoader id={queryId} />
    </>
  );
}
