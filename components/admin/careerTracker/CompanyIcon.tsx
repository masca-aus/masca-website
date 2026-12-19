import { useState } from "react";
import { initials } from "@/app/(frontend)/careers/CompanyMark";
import { trackerLogo } from "@/features/careerTracker/trackerLogo";
import type { Group } from "@/features/careerTracker/model";

export function CompanyIcon({ company }: { company: Pick<Group, "name" | "logoUrl"> }) {
  const logo = trackerLogo(company);
  const [failed, setFailed] = useState<string>();
  const tone = Array.from(company.name).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 5;
  return (
    <span className="tracker-editor__companyIcon" data-tone={tone} aria-hidden>
      {logo && failed !== logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" loading="lazy" onError={() => setFailed(logo)} />
      ) : initials(company.name) || company.name.slice(0, 1)}
    </span>
  );
}
