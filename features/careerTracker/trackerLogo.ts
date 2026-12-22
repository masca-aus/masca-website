import logoDomains from "@/app/(frontend)/careers/tracker/logoDomains.json";
import type { Group } from "./model";

const employerDomains = new Map(Object.entries(logoDomains));

// Uploads take precedence over the reviewed website icons.
export function trackerLogo(company: Pick<Group, "name" | "logoUrl">) {
  const domain = employerDomains.get(company.name);
  return company.logoUrl || (domain ? `/tracker-logos/${domain}.webp` : undefined);
}
