// Shared by the CMS select (Node, no React) and the public page, so this file
// only holds plain data; the page maps each value to a lucide icon.
export const CARE_PATHWAY_ICONS = [
  {
    value: "heart",
    label: "Heart (wellbeing)",
    keywords: ["wellbeing", "health", "mental", "care"],
  },
  {
    value: "wallet",
    label: "Wallet (money)",
    keywords: ["finance", "money", "budget", "cost"],
  },
  {
    value: "home",
    label: "House (settling in)",
    keywords: ["settl", "housing", "home", "arriv", "accommodation"],
  },
  {
    value: "graduation",
    label: "Graduation cap (study)",
    keywords: ["academic", "study", "uni", "school"],
  },
  {
    value: "briefcase",
    label: "Briefcase (work)",
    keywords: ["work", "career", "job", "employ"],
  },
  {
    value: "shield",
    label: "Shield (safety)",
    keywords: ["safe", "legal", "rights", "visa"],
  },
  {
    value: "users",
    label: "People (community)",
    keywords: ["community", "friend", "social", "people"],
  },
  { value: "compass", label: "Compass (general)", keywords: [] },
] as const;

export type CarePathwayIcon = (typeof CARE_PATHWAY_ICONS)[number]["value"];

/** The editor's choice, or a best guess from the title so new categories still look intentional. */
export function carePathwayIcon(
  chosen: string | null | undefined,
  title: string,
): CarePathwayIcon {
  const known = CARE_PATHWAY_ICONS.find((icon) => icon.value === chosen);
  if (known) return known.value;
  const lower = title.toLowerCase();
  return (
    CARE_PATHWAY_ICONS.find((icon) =>
      icon.keywords.some((word) => lower.includes(word)),
    )?.value ?? "compass"
  );
}
