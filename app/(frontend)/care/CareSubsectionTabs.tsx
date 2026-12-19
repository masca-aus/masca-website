"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { PublicCareSubsection } from "@/features/care/publicCarePathways";

export default function CareSubsectionTabs({
  title,
  subsections,
}: {
  title: string;
  subsections: PublicCareSubsection[];
}) {
  const [activeId, setActiveId] = useState(subsections[0]?.id ?? "");
  const active = subsections.find((section) => section.id === activeId) ?? subsections[0];
  const [collapsed, setCollapsed] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    function restore() {
      const found = subsections.find((item) => location.hash === "#section-" + item.id);
      if (found) setActiveId(found.id);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [subsections]);

  function select(id: string) {
    setCollapsed(false);
    setActiveId(id);
    history.replaceState(history.state, "", "#section-" + id);
  }

  // Standard tab-list keyboard behaviour: one tab stop, arrow keys to move between topics.
  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = subsections.length - 1;
    const next =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    select(subsections[next].id);
    tabRefs.current[next]?.focus();
  }

  if (!subsections.length) {
    return (
      <section className="bg-blue-50">
        <div className="container section-pad">
          <p className="mx-auto max-w-3xl text-center text-gray-700">
            More information for this section is coming soon.{" "}
            <a className="font-semibold text-blue-600 underline" href="mailto:cares@masca.org.au">
              Email MASCA Cares
            </a>
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hidden bg-blue-50 md:block">
        <div className="container py-14">
          <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-[17rem_minmax(0,1fr)]">
            <div
              role="tablist"
              aria-label={`${title} topics`}
              aria-orientation="vertical"
              className="flex flex-col gap-2 rounded-xl border border-blue-100 bg-white p-3 shadow-sm"
            >
              {subsections.map((section, index) => {
                const selected = section.id === active.id;
                return (
                  <button
                    key={section.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`care-tab-${section.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="care-topic-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(section.id)}
                    onKeyDown={(event) => moveFocus(event, index)}
                    className={`flex min-h-14 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${selected ? "bg-blue-600 text-white" : "text-blue-600 hover:bg-blue-50"}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${selected ? "bg-yellow-500 text-blue-900" : "bg-blue-50 text-blue-600"}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </button>
                );
              })}
            </div>

            <article
              id="care-topic-panel"
              role="tabpanel"
              aria-labelledby={`care-tab-${active.id}`}
              className="min-h-80 rounded-xl border border-blue-100 bg-white p-7 shadow-sm md:p-10"
            >
              <span className="eyebrow text-blue-400">{title}</span>
              <h2 className="mt-3 text-3xl text-blue-600">{active.title}</h2>
              <SectionBody active={active} />
            </article>
          </div>
        </div>
      </section>

      <div className="container py-8 md:hidden">
        {subsections.map((item) => (
          <div className="mb-3 rounded-xl border border-blue-100 bg-white" key={item.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 p-4 text-left font-bold text-blue-600"
              aria-expanded={!collapsed && active.id === item.id}
              onClick={(event) => {
                if (!collapsed && active.id === item.id) {
                  setCollapsed(true);
                  history.replaceState(history.state, "", location.pathname + location.search);
                  return;
                }
                select(item.id);
                const button = event.currentTarget;
                requestAnimationFrame(() => {
                  if (button.getBoundingClientRect().top < 80)
                    button.scrollIntoView({ block: "center", behavior: "instant" });
                });
              }}
            >
              {item.title}
              <ChevronDown
                aria-hidden
                size={18}
                className={`shrink-0 ${!collapsed && active.id === item.id ? "rotate-180" : ""}`}
              />
            </button>
            {!collapsed && active.id === item.id && (
              <div className="px-4 pb-5">
                <SectionBody active={active} />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SectionBody({ active }: { active: PublicCareSubsection }) {
  return (
    <>
      {active.shortDescription ? (
        <p className="mt-5 max-w-2xl font-semibold leading-relaxed text-gray-700">{active.shortDescription}</p>
      ) : null}
      <div
        className={`mt-5 grid items-center gap-6 ${active.image ? "md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.85fr)]" : ""}`}
      >
        <p className="max-w-2xl whitespace-pre-line leading-relaxed text-gray-700">
          {active.detail || "More information for this topic is coming soon."}
        </p>
        {active.image ? (
          // Uploads are served from the configured public Supabase Storage bucket.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={active.image.url} alt={active.image.alt} className="h-auto w-full rounded-xl" />
        ) : null}
      </div>
      {active.links.length ? (
        <section aria-label="Additional links" className="bg-white">
          <div className="mt-6 border-t border-blue-100 pt-5">
            <div className="mx-auto max-w-6xl">
              <h3 className="text-lg text-blue-600">Additional links</h3>
              <div className="mt-3 grid gap-3">
                {active.links.map((link) => {
                  const external = /^https:\/\//i.test(link.url);
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="rounded-lg border border-blue-100 bg-blue-50 p-4 font-bold text-blue-600 transition hover:border-blue-600 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      {link.label}
                      <span className="ml-2" aria-hidden="true">
                        {external ? "↗" : "→"}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
