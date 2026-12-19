"use client";

import { Fragment, useId, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, ChevronDown, Eye, FileText, Pencil, Plus, Search } from "lucide-react";
import { autoUpdate, flip, offset, shift, useFloating } from "@floating-ui/react-dom";
import { applicationHref, deadlineLabel, industries, type Group } from "@/features/careerTracker/model";
import { ChoiceSelect } from "@/components/forms/ChoiceSelect";
import { SectionToolbar } from "../SectionToolbar";
import { TrackerRecordForm, type TrackerSelection } from "./TrackerRecordForm";
import "./editor.css";

function DisciplineSummary({ values }: { values: string[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { refs: { setReference, setFloating }, floatingStyles } = useFloating({
    open, placement: "bottom-start", strategy: "fixed",
    middleware: [offset(6), flip(), shift({ padding: 12 })],
    whileElementsMounted: autoUpdate,
  });
  if (values.length <= 2) return values.join(", ") || "Unspecified";
  return (
    <div>
      {values.slice(0, 2).join(", ")}{" "}
      <button className="tracker-editor__more" type="button" popoverTarget={id} ref={setReference}
        aria-expanded={open}>+{values.length - 2} more</button>
      <div popover="auto" id={id} className="tracker-editor__disciplineList" style={floatingStyles}
        ref={open ? setFloating : null} onToggle={(event) => setOpen(event.newState === "open")}>
        <strong>Eligible disciplines ({values.length})</strong>
        <ul>{values.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </div>
  );
}

function OpportunityList({ company, canEdit, open }: {
  company: Group;
  canEdit: boolean;
  open: (record: TrackerSelection) => void;
}) {
  return (
    <div className="tracker-editor__companyBody">
      <p className="tracker-editor__mobileIndustries">{company.industries.join(", ")}</p>
      <div className="tracker-editor__companyToolbar">
        <h2>Opportunities</h2>
        {canEdit && <div className="tracker-editor__actions">
          <button className="tracker-editor__button" type="button" onClick={() => open({ kind: "company", group: company })}>Edit company</button>
          <button className="tracker-editor__button tracker-editor__button--filled" type="button" onClick={() => open({ kind: "role", group: company })}><Plus size={16} aria-hidden />Add opportunity</button>
        </div>}
      </div>
      {!company.roles.length ? <p className="tracker-editor__empty">No opportunities yet.</p> : (
        <table className="tracker-editor__roles" aria-label={`Opportunities at ${company.name}`}>
          <thead><tr>{["Program", "Discipline", "Applications", "Deadline", "Visibility", "Actions"].map((label) =>
            <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{company.roles.map((role) => <tr key={role.id}>
            <th scope="row">
              <strong>{role.title}</strong>
              <span className="tracker-editor__programCountry">{[role.program, role.country, role.state].filter(Boolean).join(" · ")}</span>
            </th>
            <td data-label="Discipline"><DisciplineSummary values={role.disciplines} /></td>
            <td data-label="Applications"><span className="tracker-editor__badge" data-state={role.status}>{role.status || "Unspecified"}</span></td>
            <td data-label="Deadline">{deadlineLabel(role.deadline)}</td>
            <td data-label="Visibility"><span className="tracker-editor__badge" data-state={role.published ? "Published" : "Draft"}>{role.published ? "Published" : "Draft"}</span></td>
            <td data-label="Actions">
              <div className="tracker-editor__rowActions">
                {applicationHref(role.link) && <a href={applicationHref(role.link)} target="_blank" rel="noreferrer"
                  aria-label={`Application link for ${role.title}`} title="Open application link"><ArrowUpRight size={17} aria-hidden /></a>}
                {canEdit && <button type="button" aria-label={`Edit ${role.title}`} title="Edit opportunity"
                  onClick={() => open({ kind: "role", group: company, role })}><Pencil size={15} aria-hidden /></button>}
              </div>
            </td>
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
    [group.name, ...group.industries, ...group.countries, ...group.roles.flatMap((role) => [role.title, role.state ?? ""])].some((text) => text.toLowerCase().includes(term)));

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
            <ChoiceSelect label="Industry" value={industry} onChange={setIndustry}
              placeholder="All industries" options={industries.map((value) => ({ label: value, value }))} />
          </div>
          <table className="tracker-editor__companies" aria-label="Companies">
            <thead><tr>
              <th scope="col">Company</th><th scope="col" className="tracker-editor__wide">Industry</th><th scope="col">Country</th><th scope="col" className="tracker-editor__wide">Opportunities</th>
            </tr></thead>
            <tbody>
              {companies.map((company, index) => {
                const isOpen = expanded === company.id;
                const published = company.roles.filter((role) => role.published).length;
                const drafts = company.roles.length - published;
                return <Fragment key={company.id}>
                  <tr className="tracker-editor__company" data-shaded={index % 2 === 0} data-expanded={isOpen}>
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
                    <td className="tracker-editor__wide">
                      {[published && `${published} published`, drafts && `${drafts} ${drafts === 1 ? "draft" : "drafts"}`].filter(Boolean).join(" · ") || "No opportunities"}
                    </td>
                  </tr>
                  {isOpen && <tr id={`company-${company.id}`}><td colSpan={4} className="tracker-editor__detailCell">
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
