import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";
import type { CarePathway } from "@/payload-types";
import { defaultCarePathways } from "./carePathwayDefaults";
import { carePathwayIcon, type CarePathwayIcon } from "./carePathwayIcons";
import { assignCarePathwaySlugs, carePathwayHref } from "./carePathwayLinks";

export type PublicCareSubsection = {
  id: string;
  title: string;
  shortDescription: string;
  detail: string;
  image: { url: string; alt: string } | null;
  links: { id: string; label: string; url: string }[];
};

export type PublicCarePathway = {
  id: number;
  /** URL segment made from the title, unique among its siblings. */
  slug: string;
  title: string;
  header: string;
  icon: CarePathwayIcon;
  shortDescription: string;
  children: PublicCarePathway[];
  subsections: PublicCareSubsection[];
};

type CarePathwayRecord = Omit<CarePathway, "parent" | "subsections"> & {
  parent?: number | { id?: number } | null;
  subsections?: CarePathway["subsections"];
};

function relationId(parent: CarePathwayRecord["parent"]): number | null {
  if (typeof parent === "number") return parent;
  return parent && typeof parent === "object" && typeof parent.id === "number"
    ? parent.id
    : null;
}

function buildTree(records: CarePathwayRecord[]): PublicCarePathway[] {
  const nodes = new Map<number, PublicCarePathway>();
  for (const record of records) {
    nodes.set(record.id, {
      id: record.id,
      slug: "",
      title: record.title ?? "",
      header: record.header ?? "",
      icon: carePathwayIcon(record.icon, record.title ?? ""),
      shortDescription: record.shortDescription ?? "",
      children: [],
      subsections: (Array.isArray(record.subsections) ? record.subsections : []).map((section, index) => {
        const media = section.image;
        const links = Array.isArray(section.links) ? section.links : [];
        return {
          id: section.id || `${record.id}-${index}`,
          title: section.title,
          shortDescription: section.shortDescription ?? "",
          detail: section.detail ?? "",
          image: media && typeof media === "object" && media.url ? { url: media.url, alt: media.alt ?? "" } : null,
          links: links.map((link, linkIndex) => ({
            id: link.id || `${record.id}-${index}-${linkIndex}`,
            label: link.label,
            url: link.url,
          })),
        };
      }),
    });
  }

  const roots: PublicCarePathway[] = [];
  for (const record of records) {
    const node = nodes.get(record.id);
    if (!node) continue;
    const parent = nodes.get(relationId(record.parent) ?? -1);
    if (parent) parent.children.push(node);
    // A topic whose category is gone is hidden rather than promoted to a category.
    else if (record.entryType !== "child") roots.push(node);
  }

  const sortNodes = (items: PublicCarePathway[]) => {
    items.sort((left, right) => left.id - right.id);
    items.forEach((item) => sortNodes(item.children));
  };
  sortNodes(roots);
  assignCarePathwaySlugs(roots);
  return roots;
}

function fallbackTree(): PublicCarePathway[] {
  let id = 1;
  const mapNode = (node: (typeof defaultCarePathways)[number]): PublicCarePathway => ({
    id: id++,
    slug: "",
    title: node.title,
    header: node.header ?? "",
    icon: carePathwayIcon(node.icon, node.title),
    shortDescription: node.shortDescription,
    children: (node.children ?? []).map(mapNode),
    subsections: (node.subsections ?? []).map((tab, index) => ({
      id: `fallback-${id}-${index}`,
      title: tab.title,
      shortDescription: tab.shortDescription ?? "",
      detail: tab.detail,
      image: null,
      links: [],
    })),
  });
  const roots = defaultCarePathways.map(mapNode);
  assignCarePathwaySlugs(roots);
  return roots;
}

// Cached per request: a pathway page asks for the tree once for its metadata
// and again for its content, and should only read the CMS once.
export const getPublicCarePathways = cache(async (): Promise<PublicCarePathway[]> => {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "care-pathways",
      sort: "id",
      limit: 1000,
      depth: 1,
    });
    if (result.docs.length) return buildTree(result.docs as CarePathwayRecord[]);
  } catch (error) {
    console.error("Could not load Cares pathways from the CMS.", error);
  }

  return fallbackTree();
});

/** The topic at /care/<category>/<topic>, with the category it sits under. */
export async function getPublicCareTopic(
  categorySlug: string,
  topicSlug: string,
): Promise<{ category: PublicCarePathway; topic: PublicCarePathway } | null> {
  const category = (await getPublicCarePathways()).find((item) => item.slug === categorySlug);
  const topic = category?.children.find((item) => item.slug === topicSlug);
  return category && topic ? { category, topic } : null;
}

/** Where a topic's old /care/pathways/<id> address now lives. */
export async function getPublicCareTopicHref(id: number): Promise<string | null> {
  for (const category of await getPublicCarePathways()) {
    const topic = category.children.find((item) => item.id === id);
    if (topic) return carePathwayHref(category, topic);
  }
  return null;
}
