"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useNav } from "@payloadcms/ui";
import "./preview.css";
import { useEffect, useState, useRef } from "react";
import {
  Heart,
  Wallet,
  House,
  GraduationCap,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Plus,
  Search,
  ChevronDown,
  Folder,
  PenLine,
  GripVertical,
  Ellipsis,
  FileText,
} from "lucide-react";
import { stateStamps, LandmarkArt } from "../(frontend)/care/StateCommunities";
import { useLibrary, path, match, type Entry } from "./library";
import Editor from "./Editor";
const sections = ["Resources", "Helplines", "Communities", "Page settings"];
const icons = [Heart, Wallet, House, GraduationCap];
export default function Board() {
  const { rows, save, reset, ready } = useLibrary();
  const route = useSearchParams().get("resource") || "";
  const [query, search] = useState(""),
    [entry, edit] = useState<Entry>(),
    [menu, more] = useState("");
  const { shouldAnimate, setNavOpen } = useNav();
  useEffect(() => {
    if (shouldAnimate && window.matchMedia("(min-width: 1200px)").matches)
      setNavOpen(true);
  }, [shouldAnimate, setNavOpen]);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ready || route !== "new-category") return;
    const frame = requestAnimationFrame(() => {
      const url = new URL(location.href);
      url.searchParams.delete("resource");
      history.replaceState(null, "", url);
      open({
        id: crypto.randomUUID(),
        kind: "Category",
        title: "",
        description: "",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, route]);
  const [section, topic, article] = route.split("/");
  const tab = ["resources", "helplines", "communities", "settings"].indexOf(
    section,
  );
  const index = Math.max(tab, 0),
    categories = rows.filter((e) => e.kind === "Category");
  const group = categories.find((e) => e.id === section);
  const children = (id: string) => rows.filter((e) => e.parent === id);
  const get = (id?: string) => rows.find((e) => e.id === id);
  const active = get(article);
  const drafts = rows.filter((e) => e.draft || e.revision);
  function update(e: Entry) {
    return save(
      get(e.id) ? rows.map((r) => (r.id === e.id ? e : r)) : [...rows, e],
    );
  }
  function open(e: Entry) {
    edit(e);
    modal.current?.showModal();
  }
  function go(s: string) {
    const url = new URL(location.href);
    url.searchParams.set("resource", s);
    history.pushState(null, "", url);
    search("");
    more("");
    window.scrollTo(0, 0);
  }
  function add(t: Entry, dup?: Entry) {
    const id = crypto.randomUUID();
    if (
      update({
        id,
        kind: "Article",
        parent: t.id,
        title: dup ? "Copy of " + dup.title : "",
        description: dup?.description || "",
        draft: true,
      })
    )
      go(t.parent + "/" + t.id + "/" + id);
  }
  function reorder(id: string, target: string) {
    const a = get(id),
      b = get(target);
    if (!a || !b || a.kind !== b.kind || a.parent !== b.parent || id === target)
      return;
    const next = [...rows];
    next.splice(rows.indexOf(a), 1);
    next.splice(rows.indexOf(b), 0, a);
    save(next);
  }
  function drag(e: Entry) {
    return {
      draggable: true,
      onDragStart: (event: React.DragEvent) => {
        event.stopPropagation();
        event.dataTransfer.setData("text/plain", e.id);
      },
      onDragOver: (event: React.DragEvent) => event.preventDefault(),
      onDrop: (event: React.DragEvent) => {
        event.preventDefault();
        event.stopPropagation();
        reorder(event.dataTransfer.getData("text/plain"), e.id);
      },
    };
  }
  function actions(e: Entry) {
    const siblings = children(e.parent || ""),
      i = siblings.indexOf(e);
    return (
      <div className="more">
        <button
          aria-label={"Options for " + e.title}
          aria-expanded={menu === e.id}
          onClick={() => more(menu === e.id ? "" : e.id)}
        >
          <Ellipsis size={19} />
        </button>
        {menu === e.id && (
          <div onClick={() => more("")}>
            {e.kind === "Article" && (
              <>
                <button onClick={() => add(get(e.parent)!, e)}>
                  Duplicate
                </button>
                <button onClick={() => open(e)}>Move to topic</button>
                <button onClick={() => update({ ...e, archived: !e.archived })}>
                  {e.archived ? "Restore" : "Archive"}
                </button>
              </>
            )}
            {i > 0 && (
              <button onClick={() => reorder(e.id, siblings[i - 1].id)}>
                Move up
              </button>
            )}
            {i < siblings.length - 1 && (
              <button onClick={() => reorder(e.id, siblings[i + 1].id)}>
                Move down
              </button>
            )}
            {e.kind === "Topic" && (
              <button onClick={() => open(e)}>Edit topic</button>
            )}
          </div>
        )}
      </div>
    );
  }
  function articleRow(a: Entry) {
    const t = get(a.parent)!;
    return (
      <div className="article-row" key={a.id} {...drag(a)}>
        <GripVertical size={16} />
        <button
          className="grow"
          onClick={() => go(t.parent + "/" + t.id + "/" + a.id)}
        >
          <FileText size={17} />
          {a.revision?.title || a.title || "Untitled article"}
        </button>
        <small data-live={!a.draft && !a.archived && !a.revision}>
          {a.archived
            ? "Archived"
            : a.draft
              ? "Draft"
              : a.revision
                ? "Draft changes"
                : "Published"}
        </small>
        {!a.draft && !a.archived && (
          <a
            href={path(a.id)}
            title="Read guide"
            aria-label={"Read " + a.title}
          >
            <ArrowUpRight size={17} />
          </a>
        )}
        <button onClick={() => go(t.parent + "/" + t.id + "/" + a.id)}>
          Edit
        </button>
        {actions(a)}
      </div>
    );
  }
  if (!ready) return <div className="cares-sandbox">Opening Cares…</div>;
  if (active && active.kind === "Article")
    return (
      <div className="cares-sandbox">
        <Editor
          key={active.id}
          item={active}
          context={get(topic)?.title || "Resources"}
          save={update}
          back={() => go(section + "/" + topic)}
        />
      </div>
    );
  const kind = index === 1 ? "Helpline" : group ? "Topic" : "Category";
  const filtered = rows
    .filter((e) =>
      index === 1
        ? e.kind === "Helpline"
        : index === 3
          ? e.kind === "Section"
          : group
            ? e.parent === group.id
            : section === "drafts"
              ? drafts.includes(e)
              : query
                ? ["Category", "Topic", "Article"].includes(e.kind)
                : e.kind === "Category",
    )
    .filter(
      (e) =>
        match(e.revision ? { ...e, ...e.revision } : e, query) ||
        (e.kind === "Topic" && children(e.id).some((a) => match(a, query))),
    );
  return (
    <div className="cares-sandbox">
      <header>
        <nav>
          {sections.map((s, i) => (
            <button
              key={s}
              aria-pressed={index === i}
              onClick={() =>
                go(["resources", "helplines", "communities", "settings"][i])
              }
            >
              {s}
            </button>
          ))}
        </nav>
        <Link href="/care" target="_blank" rel="noreferrer" prefetch={false}>
          View public page <ArrowUpRight size={16} />
        </Link>
      </header>
      <div className="heading">
        <div>
          {(group || section === "drafts") && (
            <button className="back" onClick={() => go("resources")}>
              <ArrowLeft size={15} />
              All resources
            </button>
          )}
          <h1>
            {group?.title ||
              (section === "drafts" ? "Drafts" : sections[index])}
          </h1>
          <p>
            {group?.description ||
              [
                "Manage the guides students see on the Cares page.",
                "Review support contacts and phone numbers.",
                "Select a state to preview its postcard and social links.",
                "Edit the wording on the Cares page.",
              ][index]}
          </p>
        </div>
        <div className="actions">
          {index === 0 && !group && (
            <button onClick={() => go("drafts")}>
              Drafts ({drafts.length})
            </button>
          )}
          {group && (
            <button onClick={() => open(group)}>
              <PenLine size={15} />
              Edit category
            </button>
          )}
          {index < 2 && (
            <button
              className="primary"
              onClick={() =>
                open({
                  id: crypto.randomUUID(),
                  kind,
                  parent: group?.id,
                  title: "",
                  description: "",
                })
              }
            >
              <Plus size={17} />
              Add {kind.toLowerCase()}
            </button>
          )}
        </div>
      </div>
      <div className="hint">
        <Link
          href="/admin/collections/care-pathways?editor=classic"
          prefetch={false}
        >
          Original editor
        </Link>
        <b>Preview</b> Sample content · Changes stay in this browser.{" "}
        <button
          onClick={() => {
            if (
              confirm(
                "Reset all Cares preview resources and discard your edits in this browser?",
              ) &&
              reset()
            ) {
              localStorage.removeItem("cares-cards");
              go("resources");
            }
          }}
        >
          Reset sample data
        </button>
      </div>
      {index === 2 ? (
        <div className="grid">
          {stateStamps.map((s) => (
            <a
              className="tile"
              key={s.code}
              target="_blank"
              rel="noreferrer"
              href={"/care?editor=communities&state=" + s.code + "#communities"}
            >
              <div className="art">
                <LandmarkArt stamp={s} />
              </div>
              <h2>{s.name}</h2>
              <p>{s.whatsappUrl ? "Instagram · WhatsApp" : "Instagram only"}</p>
              <footer>
                Edit postcard <ArrowUpRight size={16} />
              </footer>
            </a>
          ))}
        </div>
      ) : (
        <>
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search"
              placeholder={
                index === 0
                  ? "Search categories, topics and articles"
                  : "Search this list"
              }
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <div
            className={
              index === 0 && !group && !query && section !== "drafts"
                ? "grid"
                : "list"
            }
          >
            {filtered.map((e) => {
              if (e.kind === "Article") return articleRow(e);
              if (e.kind === "Category") {
                const Icon = icons[Number(e.id)] || Folder,
                  topics = children(e.id),
                  articleCount = topics
                    .flatMap((t) => children(t.id))
                    .filter((a) => !a.archived).length;
                return (
                  <button className="tile" key={e.id} onClick={() => go(e.id)}>
                    <span className="symbol">
                      <Icon size={23} />
                    </span>
                    <h2>{e.title}</h2>
                    <p>{e.description}</p>
                    <footer>
                      {topics.length} {topics.length === 1 ? "topic" : "topics"}{" "}
                      · {articleCount}{" "}
                      {articleCount === 1 ? "article" : "articles"}{" "}
                      <ArrowRight size={16} />
                    </footer>
                  </button>
                );
              }
              if (e.kind === "Topic") {
                const list = children(e.id),
                  expanded = topic === e.id || !!query;
                return (
                  <section key={e.id} className="topic">
                    <div className="topic-head" {...drag(e)}>
                      <GripVertical size={17} />
                      <button
                        className="grow"
                        aria-expanded={expanded}
                        onClick={() => {
                          search("");
                          go(e.parent + (topic === e.id ? "" : "/" + e.id));
                        }}
                      >
                        <ChevronDown size={17} />
                        {e.title}
                        <span>
                          {list.length}{" "}
                          {list.length === 1 ? "article" : "articles"}
                        </span>
                      </button>
                      {actions(e)}
                    </div>
                    {expanded && (
                      <div className="articles">
                        {list.map(articleRow)}
                        <button className="add" onClick={() => add(e)}>
                          <Plus size={17} />
                          Add article
                        </button>
                      </div>
                    )}
                  </section>
                );
              }
              return (
                <button className="row" key={e.id} onClick={() => open(e)}>
                  <div>
                    <b>{e.title}</b>
                    <p>{e.phone || e.description}</p>
                  </div>
                  <PenLine size={16} />
                </button>
              );
            })}
            {!filtered.length && (
              <p className="empty">
                {query
                  ? "No matches found."
                  : section === "drafts"
                    ? "Your drafts will appear here."
                    : "Add a topic to start writing."}
              </p>
            )}
          </div>
        </>
      )}
      <dialog ref={modal}>
        {entry && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (update({ ...entry, updated: new Date().toISOString() }))
                modal.current?.close();
            }}
          >
            <h2>
              {entry.kind === "Article"
                ? "Move article"
                : (get(entry.id) ? "Edit " : "Add ") + entry.kind.toLowerCase()}
            </h2>
            {entry.kind === "Article" ? (
              <label>
                Topic
                <select
                  value={entry.parent}
                  onChange={(e) => edit({ ...entry, parent: e.target.value })}
                >
                  {rows
                    .filter((t) => t.kind === "Topic")
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {get(t.parent)?.title} / {t.title}
                      </option>
                    ))}
                </select>
              </label>
            ) : (
              <>
                <label>
                  Title
                  <input
                    required
                    pattern=".*\S.*"
                    value={entry.title}
                    onChange={(e) => edit({ ...entry, title: e.target.value })}
                  />
                </label>
                {entry.kind === "Helpline" && (
                  <label>
                    Phone number
                    <input
                      required
                      pattern="[0-9+ ]+"
                      value={entry.phone || ""}
                      onChange={(e) =>
                        edit({ ...entry, phone: e.target.value })
                      }
                    />
                  </label>
                )}
                <label>
                  Description
                  <textarea
                    rows={4}
                    required
                    value={entry.description}
                    onChange={(e) =>
                      edit({ ...entry, description: e.target.value })
                    }
                  />
                </label>
              </>
            )}
            <footer>
              <button type="button" onClick={() => modal.current?.close()}>
                Cancel
              </button>
              <button className="primary">Apply to preview</button>
            </footer>
          </form>
        )}
      </dialog>
    </div>
  );
}
