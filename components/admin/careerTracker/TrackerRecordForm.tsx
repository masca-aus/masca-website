"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { CompanyLogoField } from "./CompanyLogoField";
import { CareerCalendarControl } from "../CareerCalendarControl";
import { ChoiceSelect } from "@/components/forms/ChoiceSelect";
import "../eventEditor.css";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import {
  countries, disciplines, industries, programs, statuses,
  type Group, type Role,
} from "@/features/careerTracker/model";

export type TrackerSelection =
  | { kind: "company"; group?: Group }
  | { kind: "role"; group: Group; role?: Role };

const publications = { draft: "Draft", published: "Published" };

function TagPicker({
  name, label, options, initial, required,
}: {
  name: string;
  label: string;
  options: readonly string[];
  initial: string[];
  required?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(initial);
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
      value={value} onChange={setValue} required={required} />
  );
}

function CompanyLocations({ initial = [] }: { initial?: Group["countries"] }) {
  const [selected, setSelected] = useState(initial.length > 1 ? "both" : initial[0] ?? "");
  return (
    <div>
      <ChoiceSelect name="companyLocation" label="Location" required searchable={false} value={selected} onChange={setSelected}
        options={[...countries.map((country) => ({ value: country, label: country })), { value: "both", label: "Malaysia and Australia" }]} />
      {countries.filter((country) => selected === "both" || selected === country).map((country) =>
        <input key={country} type="hidden" name="countries" value={country} />)}
    </div>
  );
}

export function TrackerRecordForm({
  selection, onClose, onSave,
}: {
  selection: TrackerSelection;
  onClose: () => void;
  onSave: (message: string) => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);
  const router = useRouter();
  const isCompany = selection.kind === "company";
  const role = selection.kind === "role" ? selection.role : undefined;
  const [deadline, setDeadline] = useState(role?.deadline ?? "");
  const record = isCompany ? selection.group : role;
  const published = role?.published === true;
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
      aria-busy={saving} aria-labelledby="tracker-record-title">
      <header className="tracker-editor__recordHeader">
        <div>
          <h1 ref={heading} id="tracker-record-title" tabIndex={-1}>
            {record ? "Edit" : "Add"} {isCompany ? "company" : "opportunity"}
          </h1>
          {selection.kind === "role" && <p>{selection.group.name}{selection.group.countries.length === 1 && ` · ${selection.group.countries[0]}`}</p>}
        </div>
        {!isCompany && <span className="masca-wizard-badge" data-live={published}>{defaultPublication}</span>}
      </header>

      <input type="hidden" name="kind" value={selection.kind} />
      <input type="hidden" name="id" value={record?.id ?? ""} />
      <input type="hidden" name="revision" value={record?.revision ?? ""} />
      <fieldset disabled={saving} className="tracker-editor__formFields">
        {selection.kind === "company" ? (
          <>
            <label className="tracker-editor__field">
              Company name
              <input name="name" required maxLength={120} defaultValue={selection.group?.name} />
            </label>
            <TagPicker name="industries" label="Industries" options={industries} initial={selection.group?.industries ?? []} required />
            <CompanyLocations initial={selection.group?.countries} />
            <CompanyLogoField initial={selection.group?.logoUrl} />
          </>
        ) : (
          <>
            <section className="tracker-editor__programDetails" aria-labelledby="tracker-program-details">
              <h2 id="tracker-program-details">Program details</h2>
              <input type="hidden" name="companyId" value={selection.group.id} />
              <label className="tracker-editor__field">
                Program name
                <input name="title" required maxLength={150} defaultValue={role?.title} />
              </label>
              <div className="tracker-editor__fieldGrid">
                {selection.group.countries.length === 1
                  ? <input type="hidden" name="country" value={selection.group.countries[0]} />
                  : <SelectField name="country" label="Location" options={selection.group.countries} initial={role?.country} required />}
                <SelectField name="program" label="Type" options={programs} initial={role?.program} required />
              </div>
              <TagPicker name="disciplines" label="Eligible disciplines" options={disciplines} initial={role?.disciplines ?? []} />
            </section>
            <section className="tracker-editor__applications" aria-labelledby="tracker-application">
              <h2 id="tracker-application">Applications</h2>
              <div className="tracker-editor__fieldGrid">
                <SelectField name="status" label="Application status" options={statuses} initial={role?.status} />
                <fieldset className="tracker-editor__deadline masca-event-dates">
                  <legend>Deadline <span className="tracker-editor__required">(optional)</span></legend>
                  <input type="hidden" name="deadline" value={deadline} />
                  <CareerCalendarControl label="Deadline" value={deadline} onChange={setDeadline} disabled={saving}
                    emptyLabel="Choose a date" clearLabel="Clear deadline" showIcon />
                </fieldset>
              </div>
              <label className="tracker-editor__field">
                <span>Application link or email <span className="tracker-editor__required">(required to publish)</span></span>
                <input name="link" maxLength={2000} placeholder="https://company.com/careers" defaultValue={role?.link} />
              </label>
              <p className="tracker-editor__hint">Students can use the Apply link when applications are Open or Rolling.</p>
            </section>
          </>
        )}
      </fieldset>

      {error && <p className="masca-wizard-error" role="alert" ref={errorBox} tabIndex={-1}>{error}</p>}
      <footer className="masca-wizard-footer">
        <button className="masca-wizard-secondary" type="button" disabled={saving} onClick={onClose}>Cancel</button>
        <div className="masca-wizard-save-actions">
          {isCompany ? (
            <button className="masca-wizard-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save company"}
            </button>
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
