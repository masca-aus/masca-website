// Public addresses for Cares topics. Kept free of server-only imports so the
// Cares page's client components can build links too.

type Sluggable = { id: number; title: string; slug: string; children: Sluggable[] };

// Folders that already live under /care, so a category cannot take their address.
const RESERVED_CATEGORY_SLUGS = ["contacts", "pathways"];

function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function assignSlugs(nodes: Sluggable[], reserved: string[]) {
  const taken = new Set(reserved);
  for (const node of nodes) {
    const base = slugify(node.title) || `item-${node.id}`;
    let slug = base;
    for (let copy = 2; taken.has(slug); copy++) slug = `${base}-${copy}`;
    taken.add(slug);
    node.slug = slug;
    assignSlugs(node.children, []);
  }
}

/** Names each category and topic from its title; later duplicates get "-2", "-3", … */
export function assignCarePathwaySlugs(categories: Sluggable[]) {
  assignSlugs(categories, RESERVED_CATEGORY_SLUGS);
}

/** The public address of a topic's page, e.g. /care/wellbeing/healthcare. */
export function carePathwayHref(category: { slug: string }, topic: { slug: string }): string {
  return `/care/${category.slug}/${topic.slug}`;
}
