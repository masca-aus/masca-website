import { notFound } from "next/navigation";
import { Reader } from "../../Guides";
export const metadata = {
  title: "Cares guides | MASCA",
  robots: { index: false, follow: false },
};
export default async function Guide({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  return <Reader id={(await params).slug} />;
}
