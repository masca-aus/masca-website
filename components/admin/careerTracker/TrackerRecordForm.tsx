"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CompanyIcon } from "./CompanyIcon";
import { ArrowUpRight, BriefcaseBusiness, Building2, Check, ChevronDown, Circle, CircleCheck, Send, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { CompanyLogoField } from "./CompanyLogoField";
import { CareerCalendarControl } from "../CareerCalendarControl";
import { ChoiceSelect } from "@/components/forms/ChoiceSelect";
import "../eventEditor.css";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import {
  applicationHref, countries, disciplines, industries, programs, regions, statuses,
  type Group, type Role,
} from "@/features/careerTracker/model";

export type TrackerSelection =
  | { kind: "company"; group?: Group }
  | { kind: "role"; group?: Group; role?: Role; copy?: Role };

const publications = { draft: "Draft", published: "Published" };

function TagPicker({
  name, label, options, selected, setSelected, required,
}: {
  name: string;
  label: string;
  options: readonly string[];
  selected: string[];
  setSelected: React.Dispatch<React.SetStateAction<string[]>>;
  required?: boolean;
}) {
  const [query, setQuery] = useState("");

  const [expanded, setExpanded] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = `tracker-${name}-options`;
  useEffect(() => { if (expanded) search.current?.focus(); }, [expanded]);

  function closeOptions() {
    setExpanded(false);
    setQuery("");
    trigger.current?.focus();
  }
  const matches = options.filter((value) => value.toLowerCase().includes(query.trim().toLowerCase()));

  function toggle(value: string) {
    setSelected((current) => current.includes(value)
      ? current.filter((tag) => tag !== value)
      : [...current, value]);
  }

  return (
    <fieldset className="tracker-editor__picker">
      <legend>{label} <span className="tracker-editor__required">{required ? "(required)" : "(required to publish)"}</span></legend>
      <div className="tracker-editor__pickerSummary">
        {selected.length > 0 && (
          <div className="tracker-editor__tags">
            {selected.map((value) => (
              <button type="button" key={value} onClick={() => { toggle(value); trigger.current?.focus(); }}
                aria-label={`Remove ${value}`}>
                {value} <X size={14} aria-hidden />
              </button>
            ))}
          </div>
        )}
        <button ref={trigger} type="button" aria-expanded={expanded} aria-controls={panelId} className="tracker-editor__button"
          onClick={() => expanded ? closeOptions() : setExpanded(true)}>
          {expanded ? "Done" : `${selected.length ? "Change" : "Choose"} ${name}`}
          {!expanded && <ChevronDown size={15} aria-hidden />}
        </button>
      </div>
      {selected.map((value) => <input type="hidden" key={value} name={name} value={value} />)}
      <div id={panelId} hidden={!expanded} className="tracker-editor__pickerPanel"
        onKeyDown={(event) => {
          if (event.key === "Escape") { event.preventDefault(); closeOptions(); }
        }}>
        <div className="tracker-editor__search">
          <Search size={17} aria-hidden />
          <input ref={search} type="search" aria-label={`Search ${name}`} placeholder={`Search ${name}`}
            value={query} onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} />
        </div>
        <div className="tracker-editor__options">
          {matches.map((value) => (
            <label key={value}>
              <span className="tracker-editor__check">
                <input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(value)} />
                <Check size={13} strokeWidth={3} aria-hidden />
              </span>
              {value}
            </label>
          ))}
          {!matches.length && <p>No matches.</p>}
        </div>
      </div>
    </fieldset>
  );
}

function SelectField({
  name, label, options, initial, required,
}: {
  name: string;
  label: string;
  options: readonly string[];
  initial?: string;
  required?: boolean;
}) {
  const [value, setValue] = useState(initial ?? "");
  return (
    <ChoiceSelect name={name} label={required ? label : `${label} (required to publish)`}
      options={options.map((option) => ({ label: option, value: option }))} searchable={false}
      placeholder="Choose type" value={value} onChange={setValue} required={required} />
  );
}

function ProgramLocation({ group, role }: { group?: Group; role?: Role }) {
  const [country, setCountry] = useState<string>(role?.country ?? (group?.countries.length === 1 ? group.countries[0] : ""));
  const [state, setState] = useState(role?.state ?? "");
  const options = countries.find((value) => value === country);
  return (
    <div className="tracker-editor__fieldGrid">
      <ChoiceSelect name="country" label="Country" placeholder="Choose country" required searchable={false} value={country}
        onChange={(next) => { if (next !== country) setState(""); setCountry(next); }}
        options={countries.map((value) => ({ value, label: value }))} />
      <ChoiceSelect name="state" label="State/Territory (Optional)" value={state} onChange={setState}
        placeholder={country ? "Any state or territory" : "Choose a country first"} disabled={!country}
        options={(options ? regions[options] : []).map((value) => ({ value, label: value }))} />
    </div>
  );
}

export function TrackerRecordForm({
  selection, groups, onClose, onSave,
}: {
  selection: TrackerSelection;
  groups: Group[];
  onClose: () => void;
  onSave: (message: string) => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);
  const router = useRouter();
  const [withProgram, setWithProgram] = useState(selection.kind === "role");
  const isCompany = !withProgram;
  const [creating, setCreating] = useState(selection.kind === "company" && !selection.group);
  const [companyId, setCompanyId] = useState(selection.group?.id ?? "");
  const group = groups.find((item) => item.id === companyId);
  const existing = selection.kind === "role" ? selection.role : undefined;
  const copy = selection.kind === "role" ? selection.copy : undefined;
  const role = existing ?? copy;
  const [status, setStatus] = useState<string>(existing?.status ?? "");
  const [deadline, setDeadline] = useState(existing?.deadline ?? "");
  const [companyName, setCompanyName] = useState(selection.kind === "company" ? selection.group?.name ?? "" : "");
  const [industryTags, setIndustryTags] = useState<string[]>(selection.kind === "company" ? selection.group?.industries ?? [] : []);
  const [disciplineTags, setDisciplineTags] = useState<string[]>(role?.disciplines ?? []);
  const [link, setLink] = useState(role?.link ?? "");
  const duplicate = creating && groups.find((item) => item.name.trim().toLowerCase() === companyName.trim().toLowerCase());
  const href = applicationHref(link.trim());
  const publishChecks = [
    { label: "Eligible disciplines", done: disciplineTags.length > 0 },
    { label: "Application status", done: !!status },
    { label: "Valid link or email", done: !!href },
  ];
  const record = isCompany ? selection.group : existing;
  const published = existing?.published === true;
  const defaultPublication = published ? publications.published : publications.draft;

  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (error) errorBox.current?.focus(); }, [error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget);
    const publication = submitter instanceof HTMLButtonElement && submitter.name === "publication"
      ? submitter.value
      : defaultPublication;
    if (!isCompany) form.set("publication", publication);

    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const message = await saveTrackerRecord(form);
      if (message) {
        setError(message);
        return;
      }
      router.refresh();
      onSave(isCompany
        ? "Company saved."
        : publication === publications.draft ? "Opportunity saved as a draft." : "Opportunity saved and visible on the public tracker.");
    } catch {
      setError("Save failed. Your entries are still here.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <form className="tracker-editor__record masca-event-editor" onSubmit={submit}
      data-listing={!isCompany} aria-busy={saving} aria-labelledby="tracker-record-title">
      <header className="tracker-editor__recordHeader">
        <div>
          <h1 ref={heading} id="tracker-record-title" tabIndex={-1}>
            {record ? "Edit" : "Add"} {isCompany ? "company" : "opportunity"}
          </h1>
          {!copy && <p>{isCompany
            ? record ? "Changes apply to every opportunity at this company." : "Save the company once and reuse it for future opportunities."
            : published ? "Saving updates the public listing." : "Save a private draft or publish when the details are ready."}</p>}
          {copy && <p>New intake copied from {copy.title}. Check the link and set a new status and deadline.</p>}
        </div>
        {!isCompany && <span className="masca-wizard-badge" data-live={published}>{defaultPublication}</span>}
      </header>

      <input type="hidden" name="kind" value={isCompany ? "company" : "role"} />
      <input type="hidden" name="id" value={record?.id ?? ""} />
      <input type="hidden" name="revision" value={record?.revision ?? ""} />
      <div className="tracker-editor__workspace">
        <fieldset disabled={saving} className="tracker-editor__formFields">
          <section className="tracker-editor__programDetails">
            {!isCompany && <div className="tracker-editor__companyToolbar">
              <h2><Building2 aria-hidden />Company details</h2>
              {!existing && !selection.group &&
                <button className="tracker-editor__button" type="button" onClick={() => setCreating(!creating)}>
                  {creating ? "Choose existing company" : "Add new company"}
                </button>}
            </div>}
            {isCompany || creating ? (
            <>
              {creating && <input type="hidden" name="newCompany" value="true" />}
              <label className="tracker-editor__field">
                Company name
                <input name="name" required maxLength={120} placeholder="e.g. Maybank" value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
              </label>
              {duplicate && <div className="tracker-editor__duplicate">
                <span>{duplicate.name} is already in the directory.</span>
                <button type="button" className="tracker-editor__button" onClick={() => {
                  setCompanyId(duplicate.id);
                  setCreating(false);
                  setWithProgram(true);
                  setError("");
                }}>Use existing company</button>
              </div>}
              <TagPicker name="industries" label="Industry" options={industries} selected={industryTags} setSelected={setIndustryTags} required />
              <CompanyLogoField name={companyName} initial={selection.group?.logoUrl} />
            </>
            ) : (
              <>
                {selection.group ? <input type="hidden" name="companyId" value={selection.group.id} /> :
                  <ChoiceSelect name="companyId" label="Company" placeholder="Search or select a company" required
                    options={groups.map((item) => ({ label: item.name, value: item.id }))}
                    value={companyId} onChange={setCompanyId} />}
                {group && <div className="tracker-editor__chosen">
                  <CompanyIcon company={group} />
                  <div>{selection.group && <strong>{group.name}</strong>}<p>{group.industries.join(", ") || "Industry not specified"}</p></div>
                </div>}
              </>
            )}
          </section>
          {!isCompany && (
            <>
              <section className="tracker-editor__programDetails" aria-labelledby="tracker-program-details">
                <h2 id="tracker-program-details"><BriefcaseBusiness aria-hidden />Program details</h2>
                <div className="tracker-editor__fieldGrid tracker-editor__programName">
                  <label className="tracker-editor__field">
                    Program name
                    <input name="title" required maxLength={150} placeholder="e.g. Technology Internship 2027" defaultValue={role?.title} />
                  </label>
                  <SelectField name="program" label="Type" options={programs} initial={role?.program} required />
                </div>
                <TagPicker name="disciplines" label="Discipline" options={disciplines} selected={disciplineTags} setSelected={setDisciplineTags} />
                <ProgramLocation key={creating ? "new" : companyId} group={creating ? undefined : group} role={role} />
              </section>
              <section className="tracker-editor__applications">
                <h2><Send aria-hidden />Applications</h2>
                <div className="tracker-editor__fieldGrid">
                  <ChoiceSelect name="status" placeholder="Choose status" label="Status (required to publish)" searchable={false}
                    options={statuses.map((value) => ({ label: value, value }))} value={status}
                    onChange={setStatus} />
                  <fieldset className="tracker-editor__deadline masca-event-dates">
                    <legend>Deadline <span className="tracker-editor__required">(optional)</span></legend>
                    <input type="hidden" name="deadline" value={deadline} />
                    <CareerCalendarControl label="Deadline" value={deadline} onChange={setDeadline} disabled={saving}
                      emptyLabel="Choose a date or enter text" textPlaceholder="e.g. May 2027 or Varies by role" clearLabel="Clear deadline" popover />
                  </fieldset>
                </div>
                <label className="tracker-editor__field">
                  <span>Application link or email <span className="tracker-editor__required">(required to publish)</span></span>
                  <input name="link" maxLength={2000} placeholder="https://company.com/careers" value={link} onChange={(event) => setLink(event.target.value)} />
                </label>
              </section>
            </>
          )}
        </fieldset>
        {!isCompany && (
          <aside className="tracker-editor__publish" aria-label="Publishing requirements">
            <h2>Before publishing</h2>
            <p>These fields are optional for drafts.</p>
            <ul>
              {publishChecks.map(({ label, done }) => (
                <li key={label} data-done={done}>
                  {done ? <CircleCheck size={17} aria-hidden /> : <Circle size={17} aria-hidden />}
                  <span className="tracker-editor__checkLabel">{done ? "Complete" : "Missing"} </span>{label}
                </li>
              ))}
            </ul>
            {href && !/^mailto:/i.test(href) && (
              <a className="tracker-editor__verify" href={href} target="_blank" rel="noopener noreferrer">
                Check application page <ArrowUpRight size={15} aria-hidden />
              </a>
            )}
            <p className="tracker-editor__outcome" aria-live="polite">
              {status === "Closed" ? "Published roles stay visible without an Apply link."
                : link && !href ? "Enter a valid web address or email to publish."
                : status ? "Students can apply once the opportunity is published." : "Drafts are hidden from students."}
            </p>
            {status && status !== "Closed" && <p className="tracker-editor__reviewHint">
              {/^\d{4}-\d{2}-\d{2}$/.test(deadline)
                ? "Check the closing date on the employer’s site and mark the role Closed when applications end."
                : "No exact closing date. Check the employer’s link regularly to confirm applications are still open."}
            </p>}
          </aside>
        )}
      </div>

      {error && <p className="masca-wizard-error" role="alert" ref={errorBox} tabIndex={-1}>{error}</p>}
      <footer className="masca-wizard-footer">
        <button className="masca-wizard-secondary" type="button" disabled={saving} onClick={onClose}>Cancel</button>
        <div className="masca-wizard-save-actions">
          {isCompany ? (
            <>
              {!selection.group && <button className="masca-wizard-secondary" type="button" disabled={saving}
                onClick={() => setWithProgram(true)}>Include first opportunity</button>}
              <button className="masca-wizard-primary" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save company"}
              </button>
            </>
          ) : (
            <>
              <button className={published ? "masca-wizard-primary" : "masca-wizard-secondary"} type="submit"
                name="publication" value={defaultPublication} disabled={saving}>
                {saving ? "Saving…" : published ? "Save changes" : "Save draft"}
              </button>
              <button className={published ? "masca-wizard-secondary" : "masca-wizard-primary"} type="submit"
                name="publication" value={published ? publications.draft : publications.published} disabled={saving}>
                {published ? "Move to draft" : "Publish"}
              </button>
            </>
          )}
        </div>
      </footer>
    </form>
  );
}
