"use client";

import { memo, useMemo, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarDays, ChevronDown, MapPin, Search, SearchX, X } from "lucide-react";
import { useDirectorySearch, useResultMotion } from "@/features/careerTracker/useDirectorySearch";
import { ChoiceSelect } from "@/components/forms/ChoiceSelect";
import {
  applicationHref, countries, deadlineLabel, disciplines, filterGroups, industries, programs,
  statuses, type Filters, type Group, type Role,
} from "@/features/careerTracker/model";
import CompanyMark from "../CompanyMark";
import { trackerLogo } from "@/features/careerTracker/trackerLogo";
import { TrackerSkyline } from "./TrackerSkyline";
import styles from "./tracker.module.css";

const initial: Filters = { country: "", industry: "", program: "", discipline: "", status: "" };
const fields = [
  { key: "industry", label: "Industry", options: industries, placeholder: "Any industry" },
  { key: "discipline", label: "Discipline", options: disciplines, placeholder: "Any discipline" },
  { key: "country", label: "Country", options: countries, placeholder: "Any country" },
  { key: "status", label: "Status", options: statuses, placeholder: "Any status" },
] as const;
const pageSize = 25;

function Opportunity({ role }: { role: Role }) {
  const href = role.status === "Closed" ? undefined : applicationHref(role.link);
  return (
    <article className={styles.opportunity}>
      <div>
        <h3>{role.title}</h3>
        <div className={styles.meta}>
          <span>{role.program}</span>
          <span><MapPin size={14} aria-hidden />{[role.state, role.country].filter(Boolean).join(", ")}</span>
          <span className={styles.status} data-status={role.status}>{role.status}</span>
        </div>
      </div>
      {href && <a className={styles.apply} href={href} aria-label={`Apply for ${role.title}`}>
        Apply <ArrowUpRight size={16} aria-hidden />
      </a>}
      <dl>
        <div><dt>Eligible disciplines</dt><dd>{role.disciplines.join(", ")}</dd></div>
        {role.deadline && <div><dt><CalendarDays size={14} aria-hidden />Deadline</dt><dd>{deadlineLabel(role.deadline)}</dd></div>}
      </dl>
    </article>
  );
}

const Employer = memo(function Employer({ group, eager }: { group: Group; eager: boolean }) {
  const { roles } = group;
  const logo = trackerLogo(group);
  const types = programs.filter((type) => roles.some((role) => role.program === type));
  return (
    <details data-result-row="" id={`employer-${group.id}`} className={styles.company}>
      <summary>
        <ChevronDown size={17} aria-hidden className={styles.chevron} />
        <span className={styles.employer}>
          <span className={styles.logo} data-tone={Array.from(group.name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4}><CompanyMark key={logo} name={group.name} logoUrl={logo} loading={eager ? "eager" : "lazy"} /></span>
          <span><strong>{group.name}</strong><small>{group.industries.join(", ")}</small></span>
        </span>
        <span className={styles.types}>{roles.length} {roles.length === 1 ? "role" : "roles"} · {types.join(", ")}</span>
        <span className={styles.country}>{[...new Set(roles.map((role) => role.country))].join(", ")}</span>
        <span className={styles.statuses}>
          {statuses.map((status) => {
            const total = roles.filter((role) => role.status === status).length;
            return total > 0 && <span key={status} className={styles.status} data-status={status}>
              {roles.length === total ? status : `${total} ${status.toLowerCase()}`}
            </span>;
          })}
        </span>
      </summary>
      <div className={styles.programs}>{roles.map((role) => <Opportunity key={role.id} role={role} />)}</div>
    </details>
  );
});

export function TrackerBoard({ groups }: { groups: Group[] }) {
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(0);
  const [descending, setDescending] = useState(false);
  const { term, clearSearch, searchProps } = useDirectorySearch(() => setPage(0));
  const eligible = useMemo(() => filterGroups(groups, filters), [groups, filters]);
  const matches = useMemo(() => {
    const found = !term ? eligible : eligible.flatMap((group) => {
      if (group.name.toLowerCase().includes(term)) return [group];
      const roles = group.roles.filter((role) => role.title.toLowerCase().includes(term));
      if (!roles.length) return [];
      return roles.length === group.roles.length ? [group] : [{ ...group, roles }];
    });
    return descending ? [...found].reverse() : found;
  }, [eligible, term, descending]);
  const total = matches.reduce((sum, group) => sum + group.roles.length, 0);
  const active = fields.filter(({ key }) => filters[key]);
  const filtered = !!(active.length || filters.program || term);
  const current = Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1));
  const start = current * pageSize;
  const visible = useMemo(() => matches.slice(start, start + pageSize), [matches, start]);
  const results = useResultMotion<HTMLElement>(visible);

  // The CMS links directly to employers, including those beyond the first page.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("employer-")) return;
    const index = groups.findIndex((group) => `employer-${group.id}` === id);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => setPage(Math.floor(index / pageSize)));
    return () => cancelAnimationFrame(frame);
  }, [groups]);
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("employer-")) return;
    const company = document.getElementById(id);
    if (company instanceof HTMLDetailsElement) {
      company.open = true;
      company.scrollIntoView({ block: "center" });
    }
  }, [current]);

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(0);
  }
  function clear() {
    clearSearch();
    setFilters(initial);
  }
  function changePage(next: number) {
    setPage(next);
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }

  return (
    <main id="main" className={styles.page}>
      <header className={styles.heading}>
        <div>
          <h1>Find your <span className="font-accent font-normal text-yellow-500">next role</span></h1>
          <p>Explore internships and graduate programs in Malaysia and Australia.</p>
        </div>
        <TrackerSkyline />
      </header>

      <section aria-label="Filter opportunities">
        <div className={styles.tabs} role="group" aria-label="Program type">
          {(["", ...programs]).map((value) => (
            <button type="button" key={value} aria-pressed={filters.program === value} onClick={() => updateFilter("program", value)}>
              {value === "" ? "All" : value === "Internship" ? "Internships" : "Graduate"}
            </button>
          ))}
        </div>
        <div className={styles.filters}>
          <label className={styles.search}>Search employer or program
            <span><Search size={17} aria-hidden />
              <input type="search" {...searchProps} placeholder="e.g. CIMB, engineering" />
            </span>
          </label>
          {fields.map(({ key, label, options, placeholder }) => (
            <ChoiceSelect key={key} label={label} value={filters[key]} placeholder={placeholder}
              options={options.map((item) => ({ value: item, label: item }))}
              searchable={options.length > 5} onChange={(value) => updateFilter(key, value)} />
          ))}
        </div>
        {active.length > 0 && <div className={styles.chips}>
          {active.map(({ key, label }) => (
            <button type="button" key={key} aria-label={`Remove ${label} filter`} onClick={() => updateFilter(key, "")}>
              {filters[key]} <X size={14} aria-hidden />
            </button>
          ))}
        </div>}
      </section>

      <section ref={results} tabIndex={-1} className={styles.results} aria-label="Matching employers">
        <div className={styles.count}>
          <p aria-live="polite">{matches.length} {matches.length === 1 ? "employer" : "employers"} · {total} {total === 1 ? "opportunity" : "opportunities"}</p>
          {filtered && <button type="button" className={styles.clear} onClick={clear}>Clear filters</button>}
          {!filtered && matches.length > pageSize && <span>Showing {start + 1}–{Math.min(start + pageSize, matches.length)}</span>}
        </div>
        {!total ? (
          <div className={styles.empty}>
            <SearchX size={26} aria-hidden />
            <h2>{filtered ? "No opportunities match your search." : "No opportunities are listed yet."}</h2>
            {filtered && <p>Try a different employer or remove a filter.</p>}
          </div>
        ) : (
          <>
            <div className={styles.labels}>
              <button type="button" onClick={() => { setDescending(!descending); setPage(0); }}
                aria-label={descending ? "Sort employers A to Z" : "Sort employers Z to A"}>
                Employer {descending ? <ArrowDown size={14} aria-hidden /> : <ArrowUp size={14} aria-hidden />}
              </button>
              <span>Opportunities</span><span>Country</span><span>Applications</span>
            </div>
            {visible.map((group, index) => <Employer eager={index < 4} group={group} key={group.id} />)}
            {matches.length > pageSize && <nav aria-label="Employer pages" className={styles.pagination}>
              <button type="button" disabled={!current} onClick={() => changePage(current - 1)}>Previous</button>
              <span>Page {current + 1} of {Math.ceil(matches.length / pageSize)}</span>
              <button type="button" disabled={start + pageSize >= matches.length} onClick={() => changePage(current + 1)}>Next</button>
            </nav>}
          </>
        )}
      </section>
    </main>
  );
}
