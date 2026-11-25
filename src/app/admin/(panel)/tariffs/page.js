import { redirect } from "next/navigation";

export const metadata = { title: "Tariffs - Merged into Rooms" };

export default function AdminTariffsPage() {
  redirect("/admin/rooms");
}
