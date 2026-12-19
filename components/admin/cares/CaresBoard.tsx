import type { ListViewServerProps } from "payload";
import type { CarePathway } from "@/payload-types";
import { carePathwayIcon } from "@/features/care/carePathwayIcons";
import { CaresBoardClient, type BoardCategory } from "./CaresBoardClient";
import "./caresBoard.css";

const relationId = (value: CarePathway["parent"]): number | null =>
  typeof value === "number" ? value : value && typeof value === "object" ? value.id : null;

/**
 * Replaces the Cares table with the shape editors think in:
 * Cares → category tiles → that category's topic tiles.
 */
export async function CaresBoard({ payload, user, searchParams, hasCreatePermission }: ListViewServerProps) {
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
        .filter((topic) => topic.entryType === "child" && relationId(topic.parent) === doc.id)
        .map((topic) => ({
          id: topic.id,
          title: topic.title ?? "",
          shortDescription: topic.shortDescription ?? "",
          tabCount: topic.subsections?.length ?? 0,
        })),
    }));

  const requested = Number(searchParams?.category);
  const openCategoryId = categories.some((category) => category.id === requested) ? requested : null;

  return <>{process.env.VERCEL_GIT_COMMIT_REF==="codex/cares-auth-preview" && process.env.VERCEL_ENV==="preview" && <a href="/cares-cms-preview" className="masca-action masca-action--secondary">Try the resource editor preview ↗</a>}<CaresBoardClient categories={categories} openCategoryId={openCategoryId} canCreate={hasCreatePermission} /></>;
}
