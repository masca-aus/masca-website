import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
export default function Page() {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  redirect("/admin/collections/care-pathways");
}
