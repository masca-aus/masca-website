"use client";

import { Fragment, useMemo, useId, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, Check, ChevronDown, CircleCheck, Copy, Eye, FileText, Pencil, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { autoUpdate, flip, offset, shift, useFloating } from "@floating-ui/react-dom";
import { applicationHref, countries, deadlineLabel, industries, programs, statuses, type Group, type Role } from "@/features/careerTracker/model";
import { useDirectorySearch, useResultMotion } from "@/features/careerTracker/useDirectorySearch";
import { ChoiceSelect } from "@/components/forms/ChoiceSelect";
import { SectionToolbar } from "../SectionToolbar";
import { TrackerRecordForm, type TrackerSelection } from "./TrackerRecordForm";
import { useRouter } from "next/navigation";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import { CompanyIcon } from "./CompanyIcon";
import { TrackerMenu } from "./TrackerMenu";
import "./editor.css";

function DisciplineSummary({ values }: { values: string[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { refs: { setReference, setFloating }, floatingStyles, isPositioned } = useFloating({
    open, placement: "bottom-start", strategy: "fixed",
    middleware: [offset(6), flip({ padding: 10 }), shift({ padding: 12 })],
    whileElementsMounted: autoUpdate,
  });
  if (values.length <= 2) return values.join(", ") || "Unspecified";
  return (
    <div>
      {values.slice(0, 2).join(", ")}{" "}
      <button className="tracker-editor__more" type="button" popoverTarget={id} ref={setReference}
        aria-expanded={open}>+{values.length - 2} more</button>
      <div popover="auto" id={id} className="tracker-editor__disciplineList" style={floatingStyles} data-positioned={isPositioned}
        ref={open ? setFloating : null} onToggle={(event) => setOpen(event.newState === "open")}>
        <strong>Eligible disciplines ({values.length})</strong>
        <ul>{values.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </div>
  );
}

type QuickChange = { role: Role; status: Role["status"] | "unpublish" };

function OpportunityList({ company, canEdit, open, change, busy }: {
  company: Group;
  canEdit: boolean;
  open: (record: TrackerSelection) => void;
  change: (update: QuickChange) => void;
  busy: boolean;
}) {
  return (
    <div className="tracker-editor__companyBody">
      <p className="tracker-editor__mobileIndustries">{company.industries.join(", ")}</p>
      {!company.roles.length ? <p className="tracker-editor__empty">No opportunities yet.</p> : (
        <>
          <div className="tracker-editor__entryHeader" aria-hidden="true">
            <span>Program</span><div><span>Applications</span><span>Deadline</span><span>Visibility</span></div>
          </div>
          <ul className="tracker-editor__entries" aria-label={`Opportunities at ${company.name}`}>
            {company.roles.map((role) => {
              const href = applicationHref(role.link);
              return (
                <li key={role.id}>
                  <div className="tracker-editor__entryInfo">
                    <h3>{role.title}</h3>
                    <p>{[role.program, company.countries.length > 1 && role.country, role.state].filter(Boolean).join(" · ")}</p>
                    <DisciplineSummary values={role.disciplines} />
                  </div>
                  <dl>
                    <div><dt>Applications</dt><dd>
                      {canEdit ? (
                        <TrackerMenu label={`Applications for ${role.title}: ${role.status || "Unspecified"}`} status={role.status} disabled={busy}>
                          {statuses.map((status) => (
                            <button type="button" key={status} aria-pressed={role.status === status}
                              onClick={() => { if (role.status !== status) change({ role, status }); }}>
                              <span data-state={status} className="tracker-editor__dot" />{status}
                              {role.status === status && <Check size={15} aria-hidden />}
                            </button>
                          ))}
                        </TrackerMenu>
                      ) : <span className="tracker-editor__badge" data-state={role.status}>{role.status || "Unspecified"}</span>}
                    </dd></div>
                    <div><dt>Deadline</dt><dd>{deadlineLabel(role.deadline)}</dd></div>
                    <div><dt>Visibility</dt><dd><span className="tracker-editor__badge" data-state={role.published ? "Published" : "Draft"}>{role.published ? "Published" : "Draft"}</span></dd></div>
                  </dl>
                  <div className="tracker-editor__rowActions">
                    {canEdit && <button className="tracker-editor__edit" type="button" aria-label={`Edit ${role.title}`}
                      onClick={() => open({ kind: "role", group: company, role })}><Pencil size={14} aria-hidden />Edit</button>}
                    {canEdit ? (
                      <TrackerMenu label={`More actions for ${role.title}`} disabled={busy}>
                        {href && <a href={href} target="_blank" rel="noreferrer"><ArrowUpRight size={16} aria-hidden />View application link</a>}
                        <button type="button" aria-label={`Duplicate ${role.title}`}
                          onClick={() => open({ kind: "role", group: company, copy: role })}><Copy size={15} aria-hidden />Duplicate</button>
                        {role.status !== "Closed" && <button type="button" onClick={() => change({ role, status: "Closed" })}>
                          <X size={16} aria-hidden />Close applications</button>}
                        {role.published && <button type="button" onClick={() => change({ role, status: "unpublish" })}>
                          <FileText size={15} aria-hidden />Move to draft…</button>}
                      </TrackerMenu>
                    ) : href && <a href={href} target="_blank" rel="noreferrer" aria-label={`Application link for ${role.title}`}><ArrowUpRight size={17} /></a>}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {canEdit && <button type="button" className="tracker-editor__addHere" aria-label="Add opportunity"
        onClick={() => open({ kind: "role", group: company })}><Plus size={16} aria-hidden />Add opportunity for {company.name}</button>}
    </div>
  );
}

export function TrackerEditor({ groups, canEdit }: { groups: Group[]; canEdit: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; undo?: QuickChange }>();
  const [confirmDraft, setConfirmDraft] = useState<Role>();
  const dialog = useRef<HTMLDialogElement>(null);
  async function applyChange({ role, status }: QuickChange, undo = false) {
    if (busy) return;
    setMessage("");
    setBusy(true);
    setFeedback(undefined);
    const form = new FormData();
    const draft = status === "unpublish";
    form.set("kind", draft ? "unpublish" : "status");
    form.set("id", role.id);
    form.set("companyId", role.companyId);
    form.set("revision", String(role.revision));
    form.set("status", status);
    try {
      const error = await saveTrackerRecord(form);
      if (error) {
        setFeedback({ text: error });
        router.refresh();
        return;
      }
      router.refresh();
      const effect = !role.published ? "This draft is still private."
        : status === "Closed" ? "The Apply link is hidden." : "Students can apply.";
      setFeedback({
        text: draft ? "Moved to draft. Hidden from students."
          : undo ? "Previous application status restored." : `Applications now ${status.toLowerCase()}. ${effect}`,
        undo: draft || undo ? undefined : { role: { ...role, revision: role.revision + 1 }, status: role.status },
      });
    } catch {
      setFeedback({ text: "Could not confirm the update. Refresh before retrying." });
    } finally {
      setBusy(false);
    }
  }
  function change(update: QuickChange) {
    if (update.status !== "unpublish") return void applyChange(update);
    setConfirmDraft(update.role);
    dialog.current?.showModal();
  }
  const [selection, select] = useState<TrackerSelection | null>(null);
  const [industry, setIndustry] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [animateRows, setAnimateRows] = useState(false);
  const [closing, setClosing] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 4800);
    return () => window.clearTimeout(timeout);
  }, [message]);

  function toggleCompany(id: string) {
    const animate = window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;
    setAnimateRows(true);
    setClosing(animate ? expanded : null);
    setExpanded(expanded === id ? null : id);
  }
  // Release the outgoing row even if filtering or paging interrupted its transition.
  useEffect(() => {
    if (!closing) return;
    const timeout = window.setTimeout(() => setClosing(null), 300);
    return () => window.clearTimeout(timeout);
  }, [closing]);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const [scope, setScope] = useState("Companies");
  const [country, setCountry] = useState("");
  const [program, setProgram] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const returnPoint = useRef<{ top: number; left: number; container: Element; trigger: string } | null>(null);
  useEffect(() => {
    const point = returnPoint.current;
    if (selection || !point) return;
    const target = (point.trigger && document.getElementById(point.trigger)) || listHeading.current;
    target?.focus({ preventScroll: true });
    point.container.scrollTop = point.top;
    point.container.scrollLeft = point.left;
    returnPoint.current = null;
  }, [selection]);

  const { term, clearSearch, searchProps } = useDirectorySearch(() => setPage(1));
  const metrics = useMemo(() => {
    const opportunities = groups.flatMap((group) => group.roles);
    const published = opportunities.filter((role) => role.published);
    return [
      { name: "Companies", count: groups.length, icon: Building2 },
      { name: "Published", count: published.length, icon: Eye },
      { name: "Drafts", count: opportunities.length - published.length, icon: FileText },
      ...["Open", "Rolling", "Closed"].map((name) => ({ name, icon: null, count: published.filter((role) => role.status === name).length })),
    ];
  }, [groups]);
  const companies = useMemo(() => {
    const matches = (text: string) => text.toLowerCase().includes(term);
    const matchesScope = (role: Role) => scope === "Companies" ||
      (scope === "Drafts" ? !role.published : role.published && (scope === "Published" || role.status === scope));
    return groups.flatMap((group) => {
      if (industry && !group.industries.includes(industry)) return [];
      const companyMatch = !term || matches(group.name) || group.industries.some(matches);
      const roles = group.roles.filter((role) => matchesScope(role) &&
        (!country || country === role.country) && (!program || program === role.program) &&
        (companyMatch || [role.title, role.state ?? "", role.country, ...role.disciplines].some(matches)));
      if (!roles.length && (group.roles.length || program || scope !== "Companies" ||
        (country && !group.countries.some((value) => value === country)) ||
        (!companyMatch && !group.countries.some(matches)))) return [];
      return [{ ...group, roles, hasPublicListing: group.roles.some((role) => role.published) }];
    });
  }, [groups, term, industry, scope, country, program]);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(companies.length / limit)));
  const start = (currentPage - 1) * limit;
  const visible = useMemo(() => companies.slice(start, start + limit), [companies, start, limit]);
  const body = useResultMotion<HTMLTableSectionElement>(visible);
  const matchedCount = useMemo(() => companies.reduce((n, group) => n + group.roles.length, 0), [companies]);
  const activeFilters = [industry, country, program].filter(Boolean).length;
  function reset() {
    clearSearch();
    setCountry("");
    setIndustry("");
    setProgram("");
    setScope("Companies");
  }
  function changePage(next: number) {
    setPage(next);
    listHeading.current?.focus({ preventScroll: true });
    listHeading.current?.scrollIntoView?.({ block: "start" });
  }
  function open(record: TrackerSelection) {
    const trigger = listHeading.current;
    let container = trigger?.parentElement;
    while (container && !/(auto|scroll)/.test(getComputedStyle(container).overflowY)) container = container.parentElement;
    const scroller = container ?? document.scrollingElement ?? document.documentElement;
    returnPoint.current = { top: scroller.scrollTop, left: scroller.scrollLeft, container: scroller, trigger: record.group ? `toggle-${record.group.id}` : "" };
    setFeedback(undefined);
    setMessage("");
    setAnimateRows(false);
    select(record);
  }
  function close() {
    select(null);
  }

  return (
    <main className="tracker-editor">
      {selection && canEdit ? (
        <TrackerRecordForm groups={groups} selection={selection} onClose={close} onSave={(confirmation) => {
          setMessage(confirmation);
          close();
        }} />
      ) : (
        <>
          <dialog className="tracker-editor__dialog" ref={dialog} aria-labelledby="tracker-draft-title">
            <h2 id="tracker-draft-title">Move to draft?</h2>
            <p>Students will no longer see {confirmDraft?.title}. Its application status will stay the same.</p>
            <div className="tracker-editor__actions">
              <button type="button" className="tracker-editor__button" onClick={() => dialog.current?.close()}>Cancel</button>
              <button type="button" className="tracker-editor__button tracker-editor__button--filled" onClick={() => {
                dialog.current?.close();
                if (confirmDraft) void applyChange({ role: confirmDraft, status: "unpublish" });
              }}>Move to draft</button>
            </div>
          </dialog>
          {message && <div className="tracker-editor__toast tracker-editor__saved" role="status">
            <CircleCheck size={19} aria-hidden />
            <span>{message}</span>
            <button type="button" aria-label="Dismiss confirmation" onClick={() => setMessage("")}><X size={16} aria-hidden /></button>
          </div>}
          {feedback && <div className="tracker-editor__toast" role="status">
            <span>{feedback.text}</span>
            {feedback.undo && <button type="button" onClick={() => feedback.undo && void applyChange(feedback.undo, true)}>Undo</button>}
            <button type="button" aria-label="Dismiss update" onClick={() => setFeedback(undefined)}><X size={16} aria-hidden /></button>
          </div>}
          <SectionToolbar collection="careers" actions={
            <a className="tracker-editor__public" href="/careers/tracker" target="_blank" rel="noreferrer">
              View public tracker <ArrowUpRight size={15} aria-hidden />
            </a>
          }>
            <span className="masca-section-toolbar__current" aria-current="page">Companies</span>
          </SectionToolbar>
          <header className="tracker-editor__header">
            <div className="tracker-editor__titleLine">
              <h1 ref={listHeading} tabIndex={-1}>New career tracker</h1>
              {canEdit && <div className="tracker-editor__actions">
                <button className="tracker-editor__button" type="button" onClick={() => open({ kind: "company" })}>Add company</button>
                <button className="tracker-editor__button tracker-editor__button--filled" type="button"
                  aria-label="Add opportunity from directory" onClick={() => open({ kind: "role" })}><Plus size={16} aria-hidden />Add opportunity</button>
              </div>}
            </div>
            <p>Manage companies and their internship and graduate opportunities.</p>
          </header>
          <div className="tracker-editor__overview" role="group" aria-label="Tracker overview">
            {metrics.map(({ name, count, icon: Icon }) => <button type="button" key={name} aria-label={`${name} ${count}`} aria-pressed={scope === name}
              onClick={() => { setScope(scope === name ? "Companies" : name); setPage(1); }}>
              <span>{Icon ? <Icon size={15} aria-hidden /> : <span className="tracker-editor__dot" data-state={name} />}{name}</span>
              <strong key={count}>{count}</strong>
            </button>)}
          </div>
          {!canEdit && <p className="tracker-editor__notice">Read-only. National Careers editing access is required to make changes.</p>}
          <div className="tracker-editor__controls">
            <div className="tracker-editor__search">
              <Search size={18} aria-hidden />
              <input type="search" aria-label="Search companies, programs, disciplines or industries" placeholder="Search the directory"
                {...searchProps} />
            </div>
            <button className="tracker-editor__button" type="button" aria-expanded={filtersOpen} aria-controls="tracker-directory-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={15} aria-hidden />Filters{activeFilters > 0 && ` (${activeFilters})`} <ChevronDown size={15} aria-hidden /></button>
          </div>
          <div className="tracker-editor__reveal" id="tracker-directory-filters" data-open={filtersOpen}
            inert={!filtersOpen} aria-hidden={!filtersOpen}>
            <div><div className="tracker-editor__filterPanel">
            {([
              ["Industry", industry, setIndustry, industries],
              ["Country", country, setCountry, countries],
              ["Type", program, setProgram, programs],
            ] as const).map(([label, value, update, options]) =>
              <ChoiceSelect key={label} label={label} value={value} onChange={(next) => { update(next); setPage(1); }}
                placeholder={`Any ${label.toLowerCase()}`} options={options.map((item) => ({ label: item, value: item }))} />)}
            </div></div>
          </div>
          <div className="tracker-editor__results">
            <span aria-live="polite" aria-atomic="true">{companies.length} {companies.length === 1 ? "company" : "companies"} · {matchedCount} {matchedCount === 1 ? "opportunity" : "opportunities"}</span>
            {(term || activeFilters > 0 || scope !== "Companies") &&
              <button type="button" className="tracker-editor__textButton" onClick={reset}>Clear filters</button>}
          </div>
          <table className="tracker-editor__companies" aria-label="Companies">
            <thead><tr>
              <th scope="col">Company</th><th scope="col" className="tracker-editor__wide">Industry</th><th scope="col">Country</th><th scope="col" className="tracker-editor__wide">Opportunities</th>
              {canEdit && <th scope="col" aria-label="Company actions" />}
            </tr></thead>
            <tbody ref={body}>
              {visible.map((company, index) => {
                const isOpen = expanded === company.id;
                const published = company.roles.filter((role) => role.published).length;
                const drafts = company.roles.length - published;
                return <Fragment key={company.id}>
                  <tr data-result-row="" className="tracker-editor__company" data-shaded={index % 2 === 0} data-expanded={isOpen}
                    onClick={(event) => {
                      // Keep the native toggle as the only keyboard control. Menu clicks can bubble from a portal.
                      const target = event.target;
                      if (!(target instanceof Element) || !event.currentTarget.contains(target) ||
                        target.closest("button, a, input, select, textarea, .tracker-editor__companyActions")) return;
                      const selection = window.getSelection();
                      if (selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) return;
                      toggleCompany(company.id);
                    }}>
                    <th scope="row">
                      <button type="button" id={`toggle-${company.id}`} className="tracker-editor__companyToggle"
                        aria-expanded={isOpen} aria-controls={isOpen ? `company-${company.id}` : undefined}
                        onClick={() => toggleCompany(company.id)}>
                        <CompanyIcon key={company.logoUrl} company={company} />
                        <span>{company.name}</span><ChevronDown size={15} aria-hidden />
                      </button>
                    </th>
                    <td className="tracker-editor__wide">{company.industries.join(", ")}</td>
                    <td>{(company.roles.length ? [...new Set(company.roles.map((role) => role.country))] : company.countries).join(", ") || "—"}</td>
                    <td className="tracker-editor__wide">
                      {[published && `${published} published`, drafts && `${drafts} ${drafts === 1 ? "draft" : "drafts"}`].filter(Boolean).join(" · ") || "No opportunities"}
                    </td>
                    {canEdit && <td className="tracker-editor__companyActions">
                      <TrackerMenu label={`Company actions: ${company.name}`}>
                        <button type="button" onClick={() => open({ kind: "company", group: company })}><Pencil size={15} aria-hidden />Edit company</button>
                        <button type="button" aria-label={`New program at ${company.name}`} onClick={() => open({ kind: "role", group: company })}><Plus size={16} aria-hidden />Add opportunity</button>
                        {company.hasPublicListing &&
                          <a href={`/careers/tracker#employer-${company.id}`} target="_blank" rel="noreferrer"><ArrowUpRight size={16} aria-hidden />View public listing</a>}
                      </TrackerMenu>
                    </td>}
                  </tr>
                  {(isOpen || closing === company.id) && <tr id={`company-${company.id}`} inert={!isOpen} aria-hidden={!isOpen}><td colSpan={canEdit ? 5 : 4} className="tracker-editor__detailCell">
                    <div className="tracker-editor__reveal" data-open={isOpen} data-animate={animateRows}>
                      <div><OpportunityList change={change} busy={busy} company={company} canEdit={canEdit} open={open} /></div>
                    </div>
                  </td></tr>}
                </Fragment>;
              })}
            </tbody>
          </table>
          {!companies.length && <p className="tracker-editor__empty">{groups.length ? "No companies match your search or filters." : "No companies have been added."}</p>}
          {companies.length > 10 && <nav aria-label="Company pages" className="tracker-editor__pages">
            <span>{start + 1}–{Math.min(start + limit, companies.length)} of {companies.length}</span>
            <ChoiceSelect label="Per page" required searchable={false} value={String(limit)}
              options={["10", "20", "50"].map((value) => ({ label: value, value }))}
              onChange={(value) => { setLimit(Number(value)); setPage(1); }} />
            <button className="tracker-editor__button" type="button" disabled={!start} onClick={() => changePage(currentPage - 1)}>Previous</button>
            <button className="tracker-editor__button" type="button" disabled={start + limit >= companies.length} onClick={() => changePage(currentPage + 1)}>Next</button>
          </nav>}
        </>
      )}
    </main>
  );
}
