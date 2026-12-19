// Copies what the public Cares page shows into the CMS, so editors start from
// the real wording instead of blank fields and hidden fallbacks.
//
// Only ever fills gaps: a field an editor has typed into, a list they have
// started, or a category/topic they have removed is left exactly as it is.
// Imported by a migration and the preview bootstrap (Node, no path aliases).
import type { Payload, PayloadRequest } from "payload";
import { defaultCarePathways } from "./carePathwayDefaults.ts";
import { defaultCareHelplines, defaultCarePageCopy, defaultCareStates } from "./carePageCopy.ts";

type Args = { payload: Payload; req?: Partial<PayloadRequest> };
type Words = Record<string, string | null | undefined>;

const blank = (value: unknown) => typeof value !== "string" || value.trim() === "";

/** The saved group with each blank field filled from the standard wording. */
function fillWords(saved: Words | null | undefined, defaults: Record<string, string>) {
  const filled: Words = { ...saved };
  let changed = false;
  for (const [key, value] of Object.entries(defaults)) {
    if (blank(filled[key])) {
      filled[key] = value;
      changed = true;
    }
  }
  return { filled, changed };
}

export async function seedCarePage({ payload, req }: Args): Promise<boolean> {
  const page = (await payload.findGlobal({ slug: "care-page", depth: 0, overrideAccess: true, req })) as unknown as Record<string, unknown>;
  const copy = defaultCarePageCopy;
  const data: Record<string, unknown> = {};

  for (const group of ["hero", "helplinesIntro", "offlineCard", "pathwaysIntro", "statesIntro", "closing"] as const) {
    const { filled, changed } = fillWords(page[group] as Words, copy[group]);
    if (changed) data[group] = filled;
  }
  const single = {
    metaDescription: copy.metaDescription,
    topicPageEyebrow: copy.topicPageEyebrow,
    instagramDescription: copy.communities.instagram,
    whatsappDescription: copy.communities.whatsapp,
  };
  for (const [key, value] of Object.entries(single)) if (blank(page[key])) data[key] = value;

  if (!Array.isArray(page.helplines) || page.helplines.length === 0) {
    data.helplines = defaultCareHelplines.map(({ name, category, description, phone, urgent }) => ({ name, category, description, phone, urgent }));
  }
  if (!Array.isArray(page.states) || page.states.length === 0) {
    data.states = defaultCareStates.map(({ code, instagramUrl, whatsappUrl }) => ({ state: code, instagramUrl, whatsappUrl }));
  }

  if (!Object.keys(data).length) return false;
  await payload.updateGlobal({ slug: "care-page", data, depth: 0, overrideAccess: true, req });
  return true;
}

/**
 * Fills the category labels and icons, and the Healthcare tabs, on the
 * categories and topics that already exist. Matches by title; never creates.
 */
export async function seedCarePathwayDetails({ payload, req }: Args): Promise<number> {
  const { docs } = await payload.find({
    collection: "care-pathways",
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    req,
  });
  const sameTitle = (left: string | null | undefined, right: string) =>
    (left ?? "").trim().toLowerCase() === right.trim().toLowerCase();
  let updated = 0;

  for (const seed of defaultCarePathways) {
    const category = docs.find((doc) => doc.entryType === "parent" && sameTitle(doc.title, seed.title));
    if (!category) continue;

    const categoryData: Record<string, unknown> = {};
    // A blank header is an editorial choice. New categories receive the seed header at creation.
    if (seed.icon && !category.icon) categoryData.icon = seed.icon;
    if (Object.keys(categoryData).length) {
      await payload.update({ collection: "care-pathways", id: category.id, data: categoryData, overrideAccess: true, req });
      updated += 1;
    }

    for (const topicSeed of seed.children ?? []) {
      if (!topicSeed.subsections?.length) continue;
      const topic = docs.find((doc) => {
        const parent = typeof doc.parent === "object" && doc.parent ? doc.parent.id : doc.parent;
        return doc.entryType === "child" && parent === category.id && sameTitle(doc.title, topicSeed.title);
      });
      if (!topic || topic.subsections?.length) continue;
      await payload.update({
        collection: "care-pathways",
        id: topic.id,
        data: { subsections: topicSeed.subsections },
        overrideAccess: true,
        req,
      });
      updated += 1;
    }
  }
  return updated;
}

export async function seedCareContent(args: Args) {
  const page = await seedCarePage(args);
  const pathways = await seedCarePathwayDetails(args);
  return { page, pathways };
}
