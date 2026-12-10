"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight, BriefcaseBusiness, Building2, Check, ChevronDown, Eye, FileText, Plus, Search,
} from "lucide-react";
import type { Group } from "@/features/careerTracker/model";
import { TrackerRecordForm, type TrackerSelection } from "./TrackerRecordForm";
import "./editor.css";

export function TrackerEditor({
  groups,
  canEdit,
}: {
  groups: Group[];
  canEdit: boolean;
}) {
  const [selection, select] = useState<TrackerSelection | null>(null);
  const [query, setQuery] = useState("");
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
  const companies = groups.filter((group) => group.name.toLowerCase().includes(query.trim().toLowerCase()));
  const roles = groups.flatMap((group) => group.roles);
  const drafts = roles.filter((role) => !role.published).length;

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
        <TrackerRecordForm
          selection={selection}
          onClose={close}
          onSave={(confirmation) => {
            setMessage(confirmation);
            close();
          }}
        />
      ) : (
        <>
          <header className="tracker-editor__header">
            <div>
              <h1 ref={listHeading} tabIndex={-1}>New career tracker</h1>
              <p>Manage employers and their internship and graduate opportunities.</p>
            </div>
            <div className="tracker-editor__actions">
              <a className="tracker-editor__button" href="/careers/tracker" target="_blank" rel="noreferrer">
                View public tracker <ArrowUpRight size={16} aria-hidden />
              </a>
              {canEdit && (
                <button className="tracker-editor__button tracker-editor__button--primary" type="button" onClick={() => open({ kind: "company" })}>
                  <Plus size={17} aria-hidden /> Add company
                </button>
              )}
            </div>
          </header>

          <div className="tracker-editor__stats">
            <div><Building2 size={19} aria-hidden /><strong>{groups.length}</strong> Companies</div>
            <div><Eye size={19} aria-hidden /><strong>{roles.length - drafts}</strong> Published</div>
            <div><FileText size={19} aria-hidden /><strong>{drafts}</strong> Drafts</div>
          </div>

          {!canEdit && <p className="tracker-editor__notice"><Eye size={17} aria-hidden /> Read-only. National Careers editing access is required to make changes.</p>}
          <div role="status" className="tracker-editor__success">
            {message && <><Check size={17} aria-hidden />{message}</>}
          </div>

          <section className="tracker-editor__directory" aria-labelledby="tracker-companies">
            <div className="tracker-editor__directoryHeader">
              <h2 id="tracker-companies">Companies</h2>
              <div className="tracker-editor__search">
                <Search size={17} aria-hidden />
                <input type="search" aria-label="Search companies" placeholder="Search companies" value={query}
                  onChange={(event) => setQuery(event.target.value)} />
              </div>
            </div>
            {!companies.length && (
              <p className="tracker-editor__empty">{query.trim() ? "No companies match your search." : "No companies have been added."}</p>
            )}
            {companies.map((company) => {
              const isOpen = expanded === company.id;
              return (
                <section className="tracker-editor__company" key={company.id}>
                  <button className="tracker-editor__companyToggle" type="button"
                    aria-expanded={isOpen} aria-controls={`tracker-company-${company.id}`}
                    onClick={() => setExpanded(isOpen ? null : company.id)}>
                    <span className="tracker-editor__companyIcon"><Building2 size={20} aria-hidden /></span>
                    <span className="tracker-editor__companyName">
                      <strong>{company.name}</strong>
                      <small>{company.industries.join(" · ")}</small>
                    </span>
                    <span className="tracker-editor__companyCount">{company.roles.length} {company.roles.length === 1 ? "opportunity" : "opportunities"}</span>
                    <ChevronDown size={18} aria-hidden />
                  </button>
                  <div className="tracker-editor__companyBody" id={`tracker-company-${company.id}`} hidden={!isOpen}>
                    <div className="tracker-editor__companyToolbar">
                      <h3>Opportunities</h3>
                      {canEdit && (
                        <div className="tracker-editor__actions">
                          <button className="tracker-editor__button" type="button" onClick={() => open({ kind: "company", group: company })}>Edit company</button>
                          <button className="tracker-editor__button tracker-editor__button--primary" type="button" onClick={() => open({ kind: "role", group: company })}>
                            <Plus size={16} aria-hidden /> Add opportunity
                          </button>
                        </div>
                      )}
                    </div>
                    {!company.roles.length && <p className="tracker-editor__empty">No opportunities yet.</p>}
                    {company.roles.map((role) => (
                      <article className="tracker-editor__role" key={role.id}>
                        <BriefcaseBusiness className="tracker-editor__roleIcon" size={17} aria-hidden />
                        <div className="tracker-editor__roleTitle">
                          <h4>{role.title}</h4>
                          <p>{role.country} · {role.program}</p>
                        </div>
                        <div className="tracker-editor__roleBadges">
                          <span className="tracker-editor__badge" data-state={role.status}>{role.status || "Status pending"}</span>
                          <span className="tracker-editor__badge" data-state={role.published ? "Published" : "Draft"}>
                            {role.published ? "Published" : "Draft"}
                          </span>
                        </div>
                        {canEdit && (
                          <button className="tracker-editor__button" type="button" aria-label={`Edit ${role.title}`}
                            onClick={() => open({ kind: "role", group: company, role })}>Edit</button>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}
