"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, ChevronDown, Eye, FileText, Search } from "lucide-react";
import { applicationHref, industries, type Group, type Role } from "@/features/careerTracker/model";
import { SectionToolbar } from "../SectionToolbar";
import { TrackerRecordForm, type TrackerSelection } from "./TrackerRecordForm";
import "./editor.css";

const deadlineFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function OpportunityList({ company, canEdit, open }: {
  company: Group;
  canEdit: boolean;
  open: (record: TrackerSelection) => void;
}) {
  function title(role: Role) {
    return canEdit ? (
      <button className="tracker-editor__textButton" type="button" aria-label={`Edit ${role.title}`}
        onClick={() => open({ kind: "role", group: company, role })}>{role.title}</button>
    ) : role.title;
  }
  return (
    <div className="tracker-editor__companyBody">
      <p className="tracker-editor__mobileIndustries">{company.industries.join(", ")}</p>
      <div className="tracker-editor__companyToolbar">
        <h2>Opportunities</h2>
        {canEdit && <div className="tracker-editor__actions">
          <button className="tracker-editor__button" type="button" onClick={() => open({ kind: "company", group: company })}>Edit company</button>
          {company.countries.length > 0 && <button className="tracker-editor__button tracker-editor__button--filled" type="button" onClick={() => open({ kind: "role", group: company })}>Add opportunity</button>}
        </div>}
      </div>
      {!company.roles.length ? <p className="tracker-editor__empty">{!company.countries.length && canEdit ? "Edit the company and set its location to add a program." : "No opportunities yet."}</p> : (
        <table className="tracker-editor__roles" aria-label={`Opportunities at ${company.name}`}>
          <thead><tr>{["Program", "Type", "Discipline", "Status", "Deadline", "Link", "Visibility"].map((label) =>
            <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{company.roles.map((role) => <tr key={role.id}>
            <th scope="row">{title(role)}{company.countries.length > 1 && <small className="tracker-editor__programCountry">{role.country}</small>}</th>
            <td data-label="Type">{role.program}</td>
            <td data-label="Discipline">{role.disciplines.join(", ") || "Unspecified"}</td>
            <td data-label="Status"><span className="tracker-editor__badge" data-state={role.status}>{role.status || "Unspecified"}</span></td>
            <td data-label="Deadline">{role.deadline ? <time dateTime={role.deadline}>{deadlineFormat.format(new Date(role.deadline))}</time> : "No closing date"}</td>
            <td data-label="Link">{applicationHref(role.link) ? <a href={applicationHref(role.link)} target="_blank" rel="noreferrer"
              aria-label={`Application link for ${role.title}`}>View link</a> : "—"}</td>
            <td data-label="Visibility"><span className="tracker-editor__badge" data-state={role.published ? "Published" : "Draft"}>{role.published ? "Published" : "Draft"}</span></td>
          </tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

export function TrackerEditor({ groups, canEdit }: { groups: Group[]; canEdit: boolean }) {
  const [selection, select] = useState<TrackerSelection | null>(null);
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const listHeading = useRef<HTMLHeadingElement>(null);
  const returningToList = useRef(false);

  useEffect(() => {
    if (!selection && returningToList.current) {
      listHeading.current?.focus();
      returningToList.current = false;
    }
  }, [selection]);
  const opportunities = groups.flatMap((group) => group.roles);
  const publishedCount = opportunities.filter((role) => role.published).length;
  const term = query.trim().toLowerCase();
  const companies = groups.filter((group) => (!industry || group.industries.includes(industry)) &&
    [group.name, ...group.industries, ...group.countries, ...group.roles.map((role) => role.title)].some((text) => text.toLowerCase().includes(term)));

  function open(record: TrackerSelection) {
    setMessage("");
    select(record);
  }
  function close() {
    returningToList.current = true;
    select(null);
  }

  return (
    <main className="tracker-editor">
      {selection && canEdit ? (
        <TrackerRecordForm selection={selection} onClose={close} onSave={(confirmation) => {
          setMessage(confirmation);
          close();
        }} />
      ) : (
        <>
          <SectionToolbar collection="careers" actions={
            <a className="tracker-editor__button" href="/careers/tracker" target="_blank" rel="noreferrer">
              View public tracker <ArrowUpRight size={15} aria-hidden />
            </a>
          }>
            <span className="masca-section-toolbar__current" aria-current="page">Companies</span>
          </SectionToolbar>
          <header className="tracker-editor__header">
            <div className="tracker-editor__titleLine">
              <h1 ref={listHeading} tabIndex={-1}>New career tracker</h1>
              {canEdit && <button className="tracker-editor__button tracker-editor__button--filled" type="button"
                onClick={() => open({ kind: "company" })}>Add company</button>}
            </div>
            <p>Select a company to manage its opportunities.</p>
          </header>
          <dl className="tracker-editor__overview" aria-label="Tracker overview">
            <div><dt><Building2 size={16} aria-hidden />Companies</dt><dd>{groups.length}</dd></div>
            <div><dt><Eye size={16} aria-hidden />Published opportunities</dt><dd>{publishedCount}</dd></div>
            <div><dt><FileText size={16} aria-hidden />Draft opportunities</dt><dd>{opportunities.length - publishedCount}</dd></div>
          </dl>
          {!canEdit && <p className="tracker-editor__notice">Read-only. National Careers editing access is required to make changes.</p>}
          <div role="status" className="tracker-editor__success">{message}</div>
          <div className="tracker-editor__controls">
            <div className="tracker-editor__search">
              <Search size={18} aria-hidden />
              <input type="search" aria-label="Search companies, opportunities or industries" placeholder="Search the directory"
                value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <button className="tracker-editor__button" type="button" aria-expanded={filtersOpen} aria-controls="tracker-directory-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}>Filters{industry && " (1)"} <ChevronDown size={15} aria-hidden /></button>
          </div>
          <div className="tracker-editor__filterPanel" id="tracker-directory-filters" hidden={!filtersOpen}>
            <label>Industry <select value={industry} onChange={(event) => setIndustry(event.target.value)}>
              <option value="">All industries</option>
              {industries.map((name) => <option key={name}>{name}</option>)}
            </select></label>
          </div>
          <table className="tracker-editor__companies" aria-label="Companies">
            <thead><tr>
              <th scope="col">Company</th><th scope="col" className="tracker-editor__wide">Industry</th><th scope="col">Location</th><th scope="col" className="tracker-editor__wide">Opportunities</th>
              <th scope="col" className="tracker-editor__wide">Published</th><th scope="col" className="tracker-editor__wide">Drafts</th>
            </tr></thead>
            <tbody>
              {companies.map((company, index) => {
                const isOpen = expanded === company.id;
                const published = company.roles.filter((role) => role.published).length;
                return <Fragment key={company.id}>
                  <tr className="tracker-editor__company" data-shaded={index % 2 === 0}>
                    <th scope="row">
                      <button type="button" className="tracker-editor__companyToggle"
                        aria-expanded={isOpen} aria-controls={isOpen ? `company-${company.id}` : undefined}
                        onClick={() => setExpanded(isOpen ? null : company.id)}>
                        <span className="tracker-editor__companyIcon">
                          {company.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={company.logoUrl} alt="" loading="lazy" />
                          ) : <Building2 size={16} aria-hidden />}
                        </span>
                        <span>{company.name}</span><ChevronDown size={15} aria-hidden />
                      </button>
                    </th>
                    <td className="tracker-editor__wide">{company.industries.join(", ")}</td>
                    <td>{company.countries.join(", ") || "Unspecified"}</td>
                    <td className="tracker-editor__wide">{company.roles.length}</td>
                    <td className="tracker-editor__wide">{published}</td>
                    <td className="tracker-editor__wide">{company.roles.length - published}</td>
                  </tr>
                  {isOpen && <tr id={`company-${company.id}`}><td colSpan={6} className="tracker-editor__detailCell">
                    <OpportunityList company={company} canEdit={canEdit} open={open} />
                  </td></tr>}
                </Fragment>;
              })}
            </tbody>
          </table>
          {!companies.length && <p className="tracker-editor__empty">{groups.length ? "No companies match your search or filters." : "No companies have been added."}</p>}
          <p className="tracker-editor__total">{companies.length} {companies.length === 1 ? "company" : "companies"}</p>
        </>
      )}
    </main>
  );
}
