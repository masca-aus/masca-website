"use client";
import Link from "next/link";
import { useState, useEffect, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Search,
  ArrowUp,
} from "lucide-react";
import { match, path, slug, type Entry } from "@/features/care/library";
import { clean } from "@/features/care/clean";
import { carePathwayIcon } from "@/features/care/carePathwayIcons";
import type { PublicCarePage } from "@/features/care/publicCarePage";
import type { PublicCarePathway } from "./CarePathways";
import CarePathways from "./CarePathways";
import "./guides.css";

function SearchBox({ data }: { data: Entry[] }) {
  const [q, set] = useState("");
  const query = q.trim().toLowerCase();
  const parents = new Map(data.map((e) => [e.id, e]));
  const hits = data.filter((a) => {
    if (!query || a.kind !== "Article") return false;
    const topic = parents.get(a.parent || "");
    return (
      match(a, query) ||
      topic?.title.toLowerCase().includes(query) ||
      parents
        .get(topic?.parent || "")
        ?.title.toLowerCase()
        .includes(query)
    );
  });
  return (
    <div className="guide-search">
      <label>
        <Search size={19} />
        <input
          type="search"
          aria-label="Search guides"
          placeholder="Search guides, e.g. OSHC, sambal or rent"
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
  rows: data,
}: {
  intro: PublicCarePage["pathwaysIntro"];
  rows: Entry[];
}) {
  const articles = data.filter((e) => e.kind === "Article");
  function map(e: Entry): PublicCarePathway {
    const children = data.filter(
      (t) =>
        t.parent === e.id &&
        t.kind === "Topic" &&
        articles.some((a) => a.parent === t.id),
    );
    const guides = articles.filter((a) => a.parent === e.id);
    return {
      title: e.title,
      id: data.indexOf(e) + 1,
      icon: carePathwayIcon(null, e.title),

      slug:
        e.kind === "Category"
          ? slug(e.title) || e.id
          : guides.length === 1
            ? guides[0].id
            : e.id,
      shortDescription: e.description,

      children: children.map(map),
    };
  }
  return (
    <CarePathways
      pathways={data
        .filter((e) => e.kind === "Category")
        .map(map)
        .filter((e) => e.children.length)}
      intro={intro}
      tools={
        <div className="directory-tools">
          <SearchBox data={data} />
        </div>
      }
    />
  );
}
const subscribe = () => () => {};
export function Reader({ id, rows: data }: { id: string; rows: Entry[] }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const item = data.find((e) => e.id === id),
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
  if (!item || !topic || !category)
    return <Link href="/care">Back to Cares</Link>;
  const related = articles.filter((e) => e.parent === topic.id && e.id !== id);
  return (
    <main id="main" className="guide-area">
      <div className="guide-line">
        <Link href="/care#choose-a-path">
          <ArrowLeft size={16} />
          All Cares resources
        </Link>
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
          <SearchBox data={data} />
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
            <a href={"/care#path-" + (slug(category.title) || category.id)}>
              {category.title}
            </a>{" "}
            / <a href={path(topic.id)}>{topic.title}</a>
          </nav>
          <h1>{item.title}</h1>

          {item.kind === "Article" && hydrated ? (
            <div
              className="guide-copy"
              dangerouslySetInnerHTML={{ __html: clean(item.description) }}
            />
          ) : (
            <p>{item.description.replace(/<[^>]*>/g, " ")}</p>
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
