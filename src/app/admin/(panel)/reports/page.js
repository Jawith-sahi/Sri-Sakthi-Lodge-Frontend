import { redirect } from "next/navigation";

export const metadata = { title: "Reports" };

export default function AdminReportsPage() {
  redirect("/admin/dashboard");
}
