"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import {
  industries,
  disciplines,
  countries,
  programs,
  statuses,
  type Group,
  type Role,
} from "@/features/careerTracker/model";
import "./editor.css";

type Selection =
  | { kind: "company"; group?: Group }
  | { kind: "role"; group: Group; role?: Role };
function Options({ values }: { values: readonly string[] }) {
  return values.map((v) => <option key={v}>{v}</option>);
}
function Tags({
  name,
  options,
  selected,
}: {
  name: string;
  options: string[];
  selected: string[];
}) {
  const [query, setQuery] = useState("");
  return (
    <fieldset>
      <legend>
        {name === "industries" ? "Industries" : "Eligible disciplines"}
      </legend>
      <input
        aria-label={"Search " + name}
        placeholder={"Search " + name}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="tracker-checks">
        {options.map((v) => (
          <label
            key={v}
            hidden={!v.toLowerCase().includes(query.toLowerCase())}
          >
            <input
              type="checkbox"
              name={name}
              value={v}
              defaultChecked={selected.includes(v)}
            />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function RecordForm({
  selection,
  close,
}: {
  selection: Selection;
  close: () => void;
}) {
  const [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const router = useRouter();
  const company = selection.kind === "company",
    role = selection.kind === "role" ? selection.role : undefined;
  const record = company ? selection.group : role;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (saving) return;
        const form = new FormData(e.currentTarget);
        setSaving(true);
        setError("");
        try {
          const message = await saveTrackerRecord(form);
          if (message) setError(message);
          else {
            router.refresh();
            close();
          }
        } catch {
          setError("Save failed. Please try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <h2>
        {record ? "Edit" : "Add"} {company ? "company" : "opportunity"}
      </h2>
      <input type="hidden" name="kind" value={selection.kind} />
      <input type="hidden" name="id" value={record?.id ?? ""} />
      <input type="hidden" name="revision" value={record?.revision ?? ""} />
      {company ? (
        <>
          <label>
            Company name
            <input
              name="name"
              required
              maxLength={120}
              defaultValue={selection.group?.name}
            />
          </label>
          <Tags
            name="industries"
            options={industries}
            selected={selection.group?.industries ?? []}
          />
        </>
      ) : (
        <>
          <p>{selection.group.name}</p>
          <input type="hidden" name="companyId" value={selection.group.id} />
          <label>
            Opportunity title
            <input
              name="title"
              required
              maxLength={150}
              defaultValue={role?.title}
            />
          </label>
          <label>
            Location
            <select name="country" defaultValue={role?.country}>
              <Options values={countries} />
            </select>
          </label>
          <label>
            Program
            <select name="program" defaultValue={role?.program}>
              <Options values={programs} />
            </select>
          </label>
          <Tags
            name="disciplines"
            options={disciplines}
            selected={role?.disciplines ?? []}
          />
          <label>
            Application status
            <select name="status" defaultValue={role?.status ?? ""}>
              <option value="">Choose status</option>
              <Options values={statuses} />
            </select>
          </label>
          <label>
            Deadline (optional)
            <input type="date" name="deadline" defaultValue={role?.deadline} />
          </label>
          <label>
            Application link or email
            <input
              name="link"
              maxLength={2000}
              placeholder="company.com/careers"
              defaultValue={role?.link}
            />
          </label>
          <label>
            Publication
            <select
              name="publication"
              defaultValue={role?.published ? "Published" : "Draft"}
            >
              <Options values={["Draft", "Published"]} />
            </select>
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div>
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>{" "}
        <button type="button" disabled={saving} onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  );
}
export function TrackerEditor({
  groups,
  canEdit,
}: {
  groups: Group[];
  canEdit: boolean;
}) {
  const [selection, select] = useState<Selection | null>(null);
  return (
    <main className="tracker-editor">
      <a href="/careers/tracker">View public tracker ↗</a>
      <h1>New career tracker</h1>
      {selection ? (
        <RecordForm selection={selection} close={() => select(null)} />
      ) : (
        <>
          {canEdit && (
            <button onClick={() => select({ kind: "company" })}>
              Add company
            </button>
          )}
          {groups.length === 0 && <p>No companies yet.</p>}
          {groups.map((group) => (
            <details key={group.id}>
              <summary>
                {group.name} · {group.roles.length} opportunities
              </summary>
              <p>{group.industries.join(" · ")}</p>
              {canEdit && (
                <div>
                  <button onClick={() => select({ kind: "company", group })}>
                    Edit company
                  </button>{" "}
                  <button onClick={() => select({ kind: "role", group })}>
                    Add opportunity
                  </button>
                </div>
              )}
              {group.roles.map((role) => (
                <div className="tracker-editor-row" key={role.id}>
                  <span>
                    {role.title} · {role.status || "Status pending"} ·{" "}
                    {role.published ? "Published" : "Draft"}
                  </span>
                  {canEdit && (
                    <button
                      onClick={() => select({ kind: "role", group, role })}
                    >
                      Edit opportunity
                    </button>
                  )}
                </div>
              ))}
            </details>
          ))}
        </>
      )}
    </main>
  );
}
