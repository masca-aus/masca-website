"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Building2, Eye, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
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
  const matches = options.filter((value) => value.toLowerCase().includes(query.trim().toLowerCase()));

  function toggle(value: string) {
    setSelected((current) => current.includes(value)
      ? current.filter((tag) => tag !== value)
      : [...current, value]);
  }

  return (
    <fieldset className="tracker-editor__picker">
      <legend>{label}{required && <span className="tracker-editor__required"> (required)</span>}</legend>
      <div className="tracker-editor__search">
        <Search size={17} aria-hidden />
        <input type="search" aria-label={`Search ${name}`} placeholder={`Search ${name}`}
          value={query} onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
        />
      </div>
      <div className="tracker-editor__tags">
        {selected.map((value) => (
          <button type="button" key={value} onClick={() => toggle(value)} aria-label={`Remove ${value}`}>
            {value} <X size={14} aria-hidden />
          </button>
        ))}
      </div>
      {selected.map((value) => <input type="hidden" key={value} name={name} value={value} />)}
      <div className="tracker-editor__options">
        {matches.map((value) => (
          <label key={value}>
            <input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(value)} />
            {value}
          </label>
        ))}
        {!matches.length && <p>No matches.</p>}
      </div>
    </fieldset>
  );
}

function SelectField({
  name, label, options, value, placeholder, required,
}: {
  name: string;
  label: string;
  options: readonly string[];
  value?: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="tracker-editor__field">
      {label}
      <select name={name} required={required} defaultValue={value ?? ""}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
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
    <>
      <button type="button" className="tracker-editor__back" disabled={saving} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden /> Back to companies
      </button>
      <header className="tracker-editor__header">
        <div>
          <h1 ref={heading} tabIndex={-1}>{record ? "Edit" : "Add"} {isCompany ? "company" : "opportunity"}</h1>
          {!isCompany && <p className="tracker-editor__context"><Building2 size={17} aria-hidden /> {selection.group.name}</p>}
          {isCompany && <p>Set the company name and the industries students can filter by.</p>}
        </div>
      </header>

      <form className="tracker-editor__form" onSubmit={submit} aria-busy={saving}>
        <input type="hidden" name="kind" value={selection.kind} />
        <input type="hidden" name="id" value={record?.id ?? ""} />
        <input type="hidden" name="revision" value={record?.revision ?? ""} />

        <fieldset disabled={saving} className="tracker-editor__formFields">
          {selection.kind === "company" ? (
            <section className="tracker-editor__panel" aria-labelledby="tracker-company-details">
              <h2 id="tracker-company-details">Company details</h2>
              <label className="tracker-editor__field">
                Company name
                <input name="name" required maxLength={120} placeholder="Employer name" defaultValue={selection.group?.name} />
              </label>
              <TagPicker name="industries" label="Industries" options={industries} initial={selection.group?.industries ?? []} required />
            </section>
          ) : (
            <>
              <input type="hidden" name="companyId" value={selection.group.id} />
              <section className="tracker-editor__panel" aria-labelledby="tracker-role-details">
                <h2 id="tracker-role-details">Opportunity details</h2>
                <label className="tracker-editor__field">
                  Opportunity title
                  <input name="title" required maxLength={150} placeholder="e.g. Software Engineering Internship" defaultValue={role?.title} />
                </label>
                <div className="tracker-editor__fieldGrid">
                  <SelectField name="country" label="Location" options={countries} value={role?.country} placeholder="Choose a location" required />
                  <SelectField name="program" label="Program" options={programs} value={role?.program} placeholder="Choose a program" required />
                </div>
                <TagPicker name="disciplines" label="Eligible disciplines" options={disciplines} initial={role?.disciplines ?? []} />
              </section>
              <section className="tracker-editor__panel" aria-labelledby="tracker-application">
                <h2 id="tracker-application">Applications</h2>
                <div className="tracker-editor__fieldGrid">
                  <SelectField name="status" label="Application status" options={statuses} value={role?.status} placeholder="Choose a status" />
                  <label className="tracker-editor__field">
                    <span>Deadline <span className="tracker-editor__required">(optional)</span></span>
                    <input type="date" name="deadline" defaultValue={role?.deadline} />
                  </label>
                </div>
                <label className="tracker-editor__field">
                  Application link or email
                  <input name="link" maxLength={2000} placeholder="https://company.com/careers" defaultValue={role?.link} />
                </label>
                <p className="tracker-editor__hint">Closed opportunities stay visible without an Apply link.</p>
              </section>
            </>
          )}
        </fieldset>

        <aside className="tracker-editor__panel tracker-editor__save" aria-labelledby="tracker-save-heading">
          <h2 id="tracker-save-heading">{isCompany ? "Save company" : "Visibility"}</h2>
          {isCompany ? (
            <p className="tracker-editor__hint">The company appears on the public tracker once it has a published opportunity.</p>
          ) : (
            <>
              <span className="tracker-editor__badge" data-state={published ? "Published" : "Draft"}>
                <Eye size={14} aria-hidden /> {defaultPublication}
              </span>
              <p className="tracker-editor__hint">
                {published ? "Students can see this opportunity. Move it to draft to hide it." : "Drafts are hidden from students. To publish, add an application link, a status and at least one discipline."}
              </p>
            </>
          )}

          {error && <p className="tracker-editor__error" role="alert" ref={errorBox} tabIndex={-1}>{error}</p>}
          <div className="tracker-editor__saveActions">
            {isCompany ? (
              <button className="tracker-editor__button tracker-editor__button--primary" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save company"}
              </button>
            ) : (
              <>
                <button className="tracker-editor__button tracker-editor__button--primary" type="submit"
                  name="publication" value={defaultPublication} disabled={saving}>
                  {saving ? "Saving…" : published ? "Save changes" : "Save draft"}
                </button>
                <button className="tracker-editor__button" type="submit" name="publication"
                  value={published ? publications.draft : publications.published} disabled={saving}>
                  {published ? "Move to draft" : <>Publish <ArrowUpRight size={15} aria-hidden /></>}
                </button>
              </>
            )}
            <button className="tracker-editor__back" type="button" disabled={saving} onClick={onClose}>Cancel</button>
          </div>
        </aside>
      </form>
    </>
  );
}
