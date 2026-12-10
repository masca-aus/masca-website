"use client";
import { useState } from "react";
import {
  applicationHref,
  countries,
  disciplines,
  filterGroups,
  industries,
  programs,
  statuses,
  type Filters,
  type Group,
} from "@/features/careerTracker/model";
const initial: Filters = {
  country: "",
  industry: "",
  program: "",
  discipline: "",
  status: "",
};
const fields: [keyof Filters, string, readonly string[]][] = [
  ["country", "Location", countries],
  ["industry", "Industry", industries],
  ["program", "Program", programs],
  ["discipline", "Discipline", disciplines],
  ["status", "Status", statuses],
];
export function TrackerBoard({ groups }: { groups: Group[] }) {
  const [filters, set] = useState(initial);
  const matches = filterGroups(groups, filters);
  const count = matches.reduce((sum, g) => sum + g.roles.length, 0);
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-32 text-blue-600">
      <h1 className="text-4xl font-bold">Career tracker</h1>
      <p className="mt-3 mb-8">
        Explore internships and graduate programs by employer.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {fields.map(([key, label, options]) => (
          <label className="grid gap-1 font-semibold" key={key}>
            {label}
            {key === "discipline" ? (
              <input
                list="tracker-disciplines"
                className="min-w-0 rounded-lg border p-2"
                placeholder="Any discipline"
                value={filters.discipline}
                onChange={(e) =>
                  set({ ...filters, discipline: e.target.value })
                }
              />
            ) : (
              <select
                className="min-w-0 rounded-lg border p-2"
                value={filters[key]}
                onChange={(e) => set({ ...filters, [key]: e.target.value })}
              >
                <option value="">Any {label.toLowerCase()}</option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}
          </label>
        ))}
        <datalist id="tracker-disciplines">
          {disciplines.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>
      <div className="my-6 flex items-center justify-between border-b pb-3">
        <p aria-live="polite">
          {matches.length} {matches.length === 1 ? "employer" : "employers"} ·{" "}
          {count} {count === 1 ? "opportunity" : "opportunities"}
        </p>
        {Object.values(filters).some(Boolean) && (
          <button className="underline" onClick={() => set(initial)}>
            Clear filters
          </button>
        )}
      </div>
      {!count && <p>No opportunities match these filters.</p>}
      {matches.map((g) => (
        <details
          className="mb-3 rounded-xl border border-blue-100 bg-white p-4"
          key={g.id}
        >
          <summary className="cursor-pointer">
            <strong>{g.name}</strong>{" "}
            <span className="ml-2 text-sm">
              {g.roles.length}{" "}
              {g.roles.length === 1 ? "opportunity" : "opportunities"} ·{" "}
              {statuses
                .map((s) => {
                  const n = g.roles.filter((r) => r.status === s).length;
                  return n ? n + " " + s.toLowerCase() : null;
                })
                .filter(Boolean)
                .join(" · ")}
            </span>
          </summary>
          <p className="mt-2 text-sm">{g.industries.join(" · ")}</p>
          {g.roles.map((r) => (
            <article key={r.id} className="mt-4 border-t border-blue-100 pt-4">
              <h2 className="font-semibold">{r.title}</h2>
              <p>
                {r.country} · {r.program} · {r.status}
              </p>
              <p className="text-sm">
                {r.disciplines.join(", ")}
                {r.deadline && " · Deadline " + r.deadline}
              </p>
              {r.status !== "Closed" && (
                <a
                  className="mt-2 inline-block font-semibold underline"
                  href={applicationHref(r.link)}
                >
                  Apply ↗
                </a>
              )}
            </article>
          ))}
        </details>
      ))}
    </main>
  );
}
