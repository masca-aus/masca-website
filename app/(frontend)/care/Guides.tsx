"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Search,
  ArrowUp,
  PenLine,
} from "lucide-react";
import {
  useLibrary,
  visible,
  match,
  path,
  slug,
  clean,
  type Entry,
} from "@/app/cares-cms-preview/library";
import { defaultCarePathways } from "@/features/care/carePathwayDefaults";
import type { PublicCarePage } from "@/features/care/publicCarePage";
import type { PublicCarePathway } from "@/features/care/publicCarePathways";
import CarePathways from "./CarePathways";
import "./guides.css";
const cms = "/admin/collections/care-pathways";
function SearchBox({ articles }: { articles: Entry[] }) {
  const [q, set] = useState("");
  const hits = articles.filter((a) => match(a, q));
  return (
    <div className="guide-search">
      <label>
        <Search size={19} />
        <input
          type="search"
          aria-label="Search guides"
          placeholder="Search guides"
          value={q}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") set("");
          }}
        />
      </label>
      {q.trim() && (
        <div>
          {hits.length ? (
            hits.map((a) => (
              <a key={a.id} href={path(a.id)}>
                {a.title}
                <ArrowRight size={15} />
              </a>
            ))
          ) : (
            <p>No guides found. Try another word.</p>
          )}
        </div>
      )}
    </div>
  );
}
export function Directory({
  intro,
}: {
  intro: PublicCarePage["pathwaysIntro"];
}) {
  const { rows } = useLibrary(),
    data = visible(rows),
    articles = data.filter((e) => e.kind === "Article");
  function map(e: Entry): PublicCarePathway {
    const sample = defaultCarePathways[Number(e.id)];
    const children = data.filter(
      (t) =>
        t.parent === e.id &&
        t.kind === "Topic" &&
        articles.some((a) => a.parent === t.id),
    );
    const guides = articles.filter((a) => a.parent === e.id);
    return {
      title: e.title,
      id: rows.indexOf(e) + 1,
      icon: sample?.icon || "compass",
      header: sample?.header || "",
      slug:
        e.kind === "Category"
          ? slug(sample?.title || e.id)
          : guides.length === 1
            ? guides[0].id
            : e.id,
      shortDescription: e.description,
      subsections: [],
      children: children.map(map),
    };
  }
  const section = data.find((e) => e.id === "s2");
  return (
    <CarePathways
      pathways={data.filter((e) => e.kind === "Category").map(map)}
      intro={
        section?.updated
          ? { ...intro, heading: section.title, intro: section.description }
          : intro
      }
      tools={
        <div className="directory-tools">
          <SearchBox articles={articles} />
          <a href={cms}>
            <PenLine size={15} /> CMS preview
          </a>
        </div>
      }
    />
  );
}
export function Reader({ id }: { id: string }) {
  const { rows, ready } = useLibrary(),
    data = visible(rows),
    item = data.find((e) => e.id === id),
    topics = data.filter((e) => e.kind === "Topic"),
    articles = data.filter((e) => e.kind === "Article"),
    topic = topics.find(
      (e) => e.id === (item?.kind === "Topic" ? id : item?.parent),
    ),
    category = data.find((e) => e.id === topic?.parent);
  const [menu, toggle] = useState(false),
    [scrolled, scroll] = useState(false);
  useEffect(() => {
    const check = () => scroll(window.scrollY > 450);
    window.addEventListener("scroll", check);
    return () => window.removeEventListener("scroll", check);
  }, []);
  if (!ready || !item || !topic || !category)
    return (
      <main id="main" className="guide-area">
        {ready
          ? "This guide is unavailable in this browser."
          : "Opening guide…"}{" "}
        <Link href="/care#choose-a-path">Back to Cares</Link>
      </main>
    );
  const related = articles.filter((e) => e.parent === topic.id && e.id !== id);
  return (
    <main id="main" className="guide-area">
      <div className="guide-line">
        <Link href="/care#choose-a-path">
          <ArrowLeft size={16} />
          All Cares resources
        </Link>
        <a
          href={
            cms +
            "?resource=" +
            category.id +
            "/" +
            topic.id +
            (item.kind === "Article" ? "/" + id : "")
          }
        >
          <PenLine size={15} />{" "}
          {item.kind === "Article" ? "Edit article" : "Manage topic"}
        </a>
      </div>
      <button
        className="guide-toggle"
        aria-expanded={menu}
        onClick={() => toggle(!menu)}
      >
        Browse topics <ChevronDown size={17} />
      </button>
      <div className="guide-columns">
        <aside data-open={menu}>
          <SearchBox articles={articles} />
          {data
            .filter((e) => e.kind === "Category")
            .map((c) => (
              <details key={c.id} open={c.id === category.id}>
                <summary>
                  {c.title}
                  <ChevronDown size={16} />
                </summary>
                {topics
                  .filter((t) => t.parent === c.id)
                  .map((t) => {
                    const choices = articles.filter((a) => a.parent === t.id);
                    if (!choices.length) return null;
                    return (
                      <div key={t.id}>
                        <a
                          aria-current={
                            t.id === topic.id ? "location" : undefined
                          }
                          href={path(
                            choices.length === 1 ? choices[0].id : t.id,
                          )}
                        >
                          {t.title}
                        </a>
                        {t.id === topic.id &&
                          choices.length > 1 &&
                          choices.map((a) => (
                            <a
                              className="guide-sub"
                              aria-current={a.id === id ? "page" : undefined}
                              key={a.id}
                              href={path(a.id)}
                            >
                              {a.title}
                            </a>
                          ))}
                      </div>
                    );
                  })}
              </details>
            ))}
        </aside>
        <article>
          <nav aria-label="Breadcrumb">
            <a
              href={
                "/care#path-" +
                slug(
                  defaultCarePathways[Number(category.id)]?.title ||
                    category.id,
                )
              }
            >
              {category.title}
            </a>{" "}
            / <a href={path(topic.id)}>{topic.title}</a>
          </nav>
          <h1>{item.title}</h1>
          <small>
            MASCA Cares · Preview guide
            {item.updated
              ? " · Updated " +
                new Date(item.updated).toLocaleDateString("en-AU", {
                  dateStyle: "medium",
                })
              : ""}
          </small>
          {item.kind === "Article" ? (
            <div
              className="guide-copy"
              dangerouslySetInnerHTML={{ __html: clean(item.description) }}
            />
          ) : (
            <p>{item.description}</p>
          )}
          {!!related.length && (
            <section>
              <h2>{item.kind === "Topic" ? "Guides" : "Related guides"}</h2>
              {related.map((a) => (
                <a className="guide-link" href={path(a.id)} key={a.id}>
                  {a.title}
                  <ArrowRight size={18} />
                </a>
              ))}
            </section>
          )}
          <a className="guide-contact" href="mailto:cares@masca.org.au">
            Still unsure? Email MASCA Cares ↗
          </a>
        </article>
      </div>
      {scrolled && (
        <button
          className="guide-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp size={19} />
        </button>
      )}
    </main>
  );
}
export function Wording({
  id,
  field,
  children,
}: {
  id: string;
  field: "title" | "description";
  children: React.ReactNode;
}) {
  const { rows } = useLibrary();
  return rows.find((e) => e.id === id && e.updated)?.[field] || children;
}
export function DemoContacts() {
  const { rows } = useLibrary();
  const changes = rows.filter((e) => e.kind === "Helpline" && e.updated);
  if (!changes.length) return null;
  return (
    <section className="container my-6 rounded-xl border p-5">
      <h3>Helpline edits · Preview only</h3>
      <p>Calling and downloads above use the original numbers.</p>
      {changes.map((c) => (
        <div key={c.id} className="py-3">
          <strong>
            {c.title} · {c.phone}
          </strong>
          <p>{c.description}</p>
        </div>
      ))}
    </section>
  );
}
