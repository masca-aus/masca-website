import { notFound, permanentRedirect } from "next/navigation";
import { getPublicCareTopicHref } from "@/features/care/publicCarePathways";

// Topic pages used to live at /care/pathways/<id>. They now have named
// addresses (/care/wellbeing/healthcare), so old links are sent on.
export default async function LegacyCarePathwayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const href = /^\d+$/.test(id) ? await getPublicCareTopicHref(Number(id)) : null;
  if (!href) notFound();
  permanentRedirect(href);
}
