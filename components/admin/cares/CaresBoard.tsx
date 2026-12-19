import Link from "next/link";
import type { ListViewServerProps } from "payload";
import type { CarePathway } from "@/payload-types";
import { carePathwayIcon } from "@/features/care/carePathwayIcons";
import { CaresBoardClient, type BoardCategory } from "./CaresBoardClient";
import "./caresBoard.css";
import Board from "@/app/cares-cms-preview/Board";

const relationId = (value: CarePathway["parent"]): number | null =>
  typeof value === "number"
    ? value
    : value && typeof value === "object"
      ? value.id
      : null;

/**
 * Replaces the Cares table with the shape editors think in:
 * Cares → category tiles → that category's topic tiles.
 */
export async function CaresBoard({
  payload,
  user,
  searchParams,
  hasCreatePermission,
}: ListViewServerProps) {
  const integrated =
    process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "codex/cares-auth-preview";
  if (
    integrated &&
    user &&
    hasCreatePermission &&
    searchParams?.editor !== "classic" &&
    !searchParams?.category
  ) {
    return <Board />;
  }

  const { docs } = await payload.find({
    collection: "care-pathways",
    sort: "id",
    limit: 1000,
    depth: 0,
    pagination: false,
    overrideAccess: false,
    user,
  });

  const categories: BoardCategory[] = docs
    .filter((doc) => doc.entryType === "parent")
    .map((doc) => ({
      id: doc.id,
      title: doc.title ?? "",
      header: doc.header ?? "",
      icon: carePathwayIcon(doc.icon, doc.title ?? ""),
      shortDescription: doc.shortDescription ?? "",
      topics: docs
        .filter(
          (topic) =>
            topic.entryType === "child" && relationId(topic.parent) === doc.id,
        )
        .map((topic) => ({
          id: topic.id,
          title: topic.title ?? "",
          shortDescription: topic.shortDescription ?? "",
          tabCount: topic.subsections?.length ?? 0,
        })),
    }));

  const requested = Number(searchParams?.category);
  const openCategoryId = categories.some(
    (category) => category.id === requested,
  )
    ? requested
    : null;

  return (
    <>
      {integrated && hasCreatePermission && (
        <Link
          prefetch={false}
          href="/admin/collections/care-pathways"
          className="masca-action masca-action--secondary"
        >
          Back to resource preview
        </Link>
      )}
      <CaresBoardClient
        categories={categories}
        openCategoryId={openCategoryId}
        canCreate={hasCreatePermission}
        classic={integrated}
      />
    </>
  );
}
