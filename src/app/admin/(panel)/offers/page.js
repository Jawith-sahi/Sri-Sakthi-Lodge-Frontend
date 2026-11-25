import { redirect } from "next/navigation";

export const metadata = { title: "Offers" };

export default function AdminOffersPage() {
  redirect("/admin/rooms");
}
