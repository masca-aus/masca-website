import { notFound } from "next/navigation";
import { Reader } from "../../Guides";
import { loadPublicCares } from "@/features/care/store";
import { path } from "@/features/care/library";
import { pageMetadata } from "@/utils/seo";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function guide({ params }: Props) {
  const { slug } = await params;
  const { rows } = await loadPublicCares();
  const entry = rows.find(
    (e) => e.id === slug && (e.kind === "Article" || e.kind === "Topic"),
  );
  if (!entry) notFound();
  return { entry, rows };
}
export async function generateMetadata(props: Props) {
  const { entry } = await guide(props);
  return pageMetadata({
    title: entry.title,
    description: entry.description
      .replace(/<[^>]*>/g, " ")
      .trim()
      .slice(0, 155),
    path: path(entry.id),
  });
}
export default async function Guide(props: Props) {
  const { entry, rows } = await guide(props);
  return <Reader id={entry.id} rows={rows} />;
}
