"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight, BriefcaseBusiness, Building2, ChevronDown,
  GraduationCap, MapPin, SearchX, SlidersHorizontal, X,
} from "lucide-react";
import {
  applicationHref, deadlineLabel, countries, disciplines, filterGroups, industries, programs,
  statuses, type Filters, type Group, type Role,
} from "@/features/careerTracker/model";
import CompanyMark from "../CompanyMark";
import styles from "./tracker.module.css";

const initial: Filters = { country: "", industry: "", program: "", discipline: "", status: "" };

const fields = [
  { key: "industry", label: "Industry", options: industries, icon: Building2 },
  { key: "program", label: "Type", options: programs, icon: BriefcaseBusiness },
  { key: "discipline", label: "Discipline", options: disciplines, icon: GraduationCap },
  { key: "country", label: "Country", options: countries, icon: MapPin },
  { key: "status", label: "Status", options: statuses, icon: null },
] as const;

function Opportunity({ role }: { role: Role }) {
  const href = role.status === "Closed" ? undefined : applicationHref(role.link);
  return (
    <article className={styles.opportunity}>
      <div><h3>{role.title}</h3></div>
      <p data-label="Type">{role.program}</p>
      <p data-label="Discipline">{role.disciplines.join(", ")}</p>
      <p data-label="Country">{role.country}</p>
      <p data-label="State/Territory">{role.state || "—"}</p>
      <p data-label="Status"><span className={styles.badge} data-status={role.status}>{role.status}</span></p>
      <p data-label="Deadline">{deadlineLabel(role.deadline)}</p>
      <p data-label="Link">{href ? <a className={styles.apply} href={href} aria-label={`Apply for ${role.title}`}>
        Apply <ArrowUpRight size={15} aria-hidden />
      </a> : "—"}</p>
    </article>
  );
}

export function TrackerBoard({ groups }: { groups: Group[] }) {
  const [filters, setFilters] = useState(initial);
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("employer-")) return;
    const company = document.getElementById(id);
    if (company instanceof HTMLDetailsElement) {
      company.open = true;
      company.scrollIntoView({ block: "center" });
    }
  }, []);
  const matches = filterGroups(groups, filters);
  const count = matches.reduce((sum, group) => sum + group.roles.length, 0);
  const active = fields.filter(({ key }) => filters[key]);

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <main id="main" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.width}>
          <p className={styles.eyebrow}>MASCA Careers</p>
          <h1>Career tracker</h1>
          <p className={styles.intro}>Find internships and graduate programs in Australia and Malaysia.</p>
        </div>
      </header>

      <div className={`${styles.width} ${styles.board}`}>
        <section className={styles.filters} aria-labelledby="tracker-filters-title">
          <div className={styles.filterHeader}>
            <h2 id="tracker-filters-title"><SlidersHorizontal size={19} aria-hidden /> Filter opportunities</h2>
            {active.length > 0 && (
              <button type="button" className={styles.clear} onClick={() => setFilters(initial)}>Clear filters</button>
            )}
          </div>
          <div className={styles.filterGrid}>
            {fields.map(({ key, label, options, icon: Icon }) => (
              <label key={key} data-filter={key}>
                {label}
                <span className={styles.selectWrap}>
                  {Icon && <Icon className={styles.selectIcon} size={16} aria-hidden />}
                  <select aria-label={label} data-icon={Boolean(Icon)} value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)}>
                    <option value="">Any {label.toLowerCase()}</option>
                    {options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <ChevronDown className={styles.selectArrow} size={15} aria-hidden />
                </span>
              </label>
            ))}
          </div>
          {active.length > 0 && (
            <div className={styles.selected} aria-label="Active filters">
              {active.map(({ key, label }) => (
                <button type="button" key={key} aria-label={`Remove ${label} filter`} onClick={() => updateFilter(key, "")}>
                  {filters[key]} <X size={14} aria-hidden />
                </button>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="tracker-results-title">
          <div className={styles.resultsHeader}>
            <h2 id="tracker-results-title">Employers</h2>
            <p aria-live="polite">
              {matches.length} {matches.length === 1 ? "employer" : "employers"} · {count} {count === 1 ? "opportunity" : "opportunities"}
            </p>
          </div>
          {!count && (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}><SearchX size={25} aria-hidden /></span>
              <h3>{active.length ? "No opportunities match these filters." : "No opportunities are listed yet."}</h3>
              {active.length > 0 && <p>Try a different location, program or discipline.</p>}
            </div>
          )}
          <div className={styles.companies}>
            {matches.length > 0 && <div className={styles.companyLabels} aria-hidden="true">
              <span>Company</span><span>Industry</span><span>Country</span><span>Matching opportunities</span>
            </div>}
            {matches.map((group) => (
              <details id={`employer-${group.id}`} className={styles.company} key={group.id}>
                <summary>
                  <span className={styles.companyName}>
                    <CompanyMark key={group.logoUrl} name={group.name} logoUrl={group.logoUrl ?? undefined} />
                    <strong>{group.name}</strong>
                  </span>
                  <span className={styles.companyMeta} data-label="Industry">{group.industries.join(", ")}</span>
                  <span className={styles.companyMeta} data-label="Country">{[...new Set(group.roles.map((role) => role.country))].join(", ")}</span>
                  <span className={styles.companyCounts}>
                    <span className={styles.companyTotal}>
                      {group.roles.length} {group.roles.length === 1 ? "opportunity" : "opportunities"}
                    </span>
                    <span className={styles.companyStatuses}>
                      {statuses.map((status) => {
                        const total = group.roles.filter((role) => role.status === status).length;
                        return total > 0 && <span key={status} className={styles.badge} data-status={status}>{total} {status.toLowerCase()}</span>;
                      })}
                    </span>
                  </span>
                  <span className={styles.expand}><ChevronDown size={19} aria-hidden /></span>
                </summary>
                <div className={styles.opportunities}>
                  <div className={styles.programLabels} aria-hidden="true">
                    {["Program", "Type", "Discipline", "Country", "State/Territory", "Status", "Deadline", "Link"].map((label) => <span key={label}>{label}</span>)}
                  </div>
                  {group.roles.map((role) => <Opportunity key={role.id} role={role} />)}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
