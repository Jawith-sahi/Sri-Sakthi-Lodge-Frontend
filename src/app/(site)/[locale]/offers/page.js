import { redirect } from "next/navigation";

export default async function OffersPage({ params }) {
  const { locale } = await params;
  redirect(`/${locale}/rooms`);
}
