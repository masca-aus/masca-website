"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useNav } from "@payloadcms/ui";
import "./board.css";
import { useDeferredValue, useEffect, useState, useRef } from "react";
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
  X,
  ChevronDown,
  Folder,
  PenLine,
  GripVertical,
  Ellipsis,
  FileText,
} from "lucide-react";
import PostcardEditor from "./PostcardEditor";
import {
  path,
  match,
  type Entry,
  type Snapshot,
} from "@/features/care/library";
import { applyChange, type Change } from "@/features/care/changes";
import { saveCares } from "@/features/care/actions";
import Editor from "./Editor";
const sections = ["Resources", "Helplines", "Communities", "Page settings"];
const icons = [Heart, Wallet, House, GraduationCap];
export default function Board({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const { content, revision } = snapshot;
  const { rows, cards } = content;
  const saving = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function save(change: Change) {
    if (saving.current) return false;
    const next = applyChange(content, change);
    if (!next) {
      setError("Check the title, phone number and other fields before saving.");
      return false;
    }
    if (new Blob([JSON.stringify(change)]).size > 900000) {
      setError(
        "This article is too large. Remove an image or use smaller files before saving.",
      );
      return false;
    }
    saving.current = true;
    setPending(true);
    setError("");
    try {
      const problem = await saveCares(change, revision);
      if (problem) {
        setError(problem);
        return false;
      }
      setSnapshot({ content: next, revision: revision + 1 });
      return true;
    } catch {
      setError("Couldn't save. Check your connection and try again.");
      return false;
    } finally {
      saving.current = false;
      setPending(false);
    }
  }
  const notice = error ? (
    <p role="alert">{error}</p>
  ) : pending ? (
    <p role="status">Saving…</p>
  ) : null;
  const route = useSearchParams().get("resource") || "";
  const [query, search] = useState(""),
    [entry, edit] = useState<Entry>(),
    [menu, more] = useState("");
  const { shouldAnimate, setNavOpen } = useNav();
  useEffect(() => {
    if (shouldAnimate && window.matchMedia("(min-width: 1200px)").matches)
      setNavOpen(true);
  }, [shouldAnimate, setNavOpen]);
  const picker = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = useDeferredValue(query.trim());
  useEffect(() => {
    if (!menu) return;
    function close(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest(".more")))
        more("");
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") more("");
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (route !== "new-category") return;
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
  }, [route]);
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
  const drafts = rows.filter((e) => !e.archived && (e.draft || e.revision));
  function update(entry: Entry) {
    return save({ entry });
  }
  function open(e: Entry) {
    setError("");
    edit(e);
    modal.current?.showModal();
  }
  function go(s: string, keepPosition = false) {
    const url = new URL(location.href);
    url.searchParams.set("resource", s);
    history.pushState(null, "", url);
    search("");
    more("");
    if (!keepPosition) window.scrollTo(0, 0);
  }
  async function add(t: Entry, dup?: Entry) {
    const id = crypto.randomUUID();
    if (
      await update({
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
    void save({ order: next.map((e) => e.id) });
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
          <div>
            {a.revision?.title || a.title || "Untitled article"}
            {(!group || term) && (
              <span className="origin">
                {get(t.parent)?.title} · {t.title}
              </span>
            )}
          </div>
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
  if (active && active.kind === "Article")
    return (
      <div className="cares-sandbox">
        <Editor
          notice={notice}
          pending={pending}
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
    .filter((e) => {
      if (index === 1) return e.kind === "Helpline";
      if (index === 3) return e.kind === "Section";
      if (section === "drafts") return drafts.includes(e);
      if (term) {
        if (group)
          return e.parent === group.id || get(e.parent)?.parent === group.id;
        return ["Category", "Topic", "Article"].includes(e.kind);
      }
      return group ? e.parent === group.id : e.kind === "Category";
    })
    .filter(
      (e) => !term || match(e.revision ? { ...e, ...e.revision } : e, term),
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
      {notice}
      <div key={section} className="resource-view">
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
              {group
                ? "Open a topic to edit its articles."
                : section === "drafts"
                  ? "Continue writing or review unpublished changes."
                  : [
                      "Manage the guides students see on the Cares page.",
                      "Review support contacts and phone numbers.",
                      "Select a postcard to edit its welcome note and social links.",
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
                className={index === 0 && !group ? "secondary" : "primary"}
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
            {index === 0 && !group && (
              <button
                className="primary"
                onClick={() => picker.current?.showModal()}
              >
                <Plus size={17} />
                Add article
              </button>
            )}
          </div>
        </div>
        {index === 2 ? (
          <PostcardEditor
            cards={cards}
            saveCard={(index, card) => save({ index, card })}
            error={error}
            pending={pending}
          />
        ) : (
          <>
            <label className="search">
              <Search size={18} />
              <input
                type="search"
                ref={input}
                aria-label="Search"
                placeholder={
                  index === 0
                    ? "Search categories, topics and articles"
                    : "Search this list"
                }
                value={query}
                onChange={(e) => {
                  more("");
                  search(e.target.value);
                }}
              />
              {query && (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    search("");
                    input.current?.focus();
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </label>
            <div aria-live="polite" className="matches">
              {term &&
                filtered.length +
                  " " +
                  (filtered.length === 1 ? "result" : "results")}
            </div>
            <div
              className={
                index === 0 && !group && !term && section !== "drafts"
                  ? "grid"
                  : "list"
              }
            >
              {filtered.map((e) => {
                if (e.kind === "Article") return articleRow(e);
                if (term && (e.kind === "Category" || e.kind === "Topic"))
                  return (
                    <button
                      className="row"
                      key={e.id}
                      onClick={() =>
                        go(e.parent ? e.parent + "/" + e.id : e.id)
                      }
                    >
                      <div>
                        <b>{e.title}</b>
                        <p>
                          {e.kind}
                          {e.parent ? " · " + get(e.parent)?.title : ""}
                        </p>
                      </div>
                      <ArrowRight size={16} />
                    </button>
                  );
                if (e.kind === "Category") {
                  const Icon = icons[Number(e.id)] || Folder,
                    topics = children(e.id),
                    articles = topics
                      .flatMap((t) => children(t.id))
                      .filter((a) => !a.archived),
                    published = articles.filter((a) => !a.draft).length,
                    pending = articles.filter(
                      (a) => a.draft || a.revision,
                    ).length;
                  return (
                    <button
                      className="tile category-card"
                      key={e.id}
                      onClick={() => go(e.id)}
                    >
                      <span className="symbol">
                        <Icon size={22} />
                      </span>
                      <h2>{e.title}</h2>
                      <p>
                        {topics.length}{" "}
                        {topics.length === 1 ? "topic" : "topics"} ·{" "}
                        {articles.length}{" "}
                        {articles.length === 1 ? "article" : "articles"}
                      </p>
                      <div className="activity">
                        <span>{published} published</span>
                        {pending > 0 && (
                          <span>
                            {pending} {pending === 1 ? "draft" : "drafts"}
                          </span>
                        )}
                      </div>
                      <footer>
                        Manage resources <ArrowRight size={16} />
                      </footer>
                    </button>
                  );
                }
                if (e.kind === "Topic") {
                  const list = children(e.id),
                    expanded = topic === e.id;
                  return (
                    <section key={e.id} className="topic">
                      <div className="topic-head" {...drag(e)}>
                        <GripVertical size={17} />
                        <button
                          className="grow"
                          aria-expanded={expanded}
                          aria-controls={"articles-" + e.id}
                          onClick={() => {
                            search("");
                            go(
                              e.parent + (topic === e.id ? "" : "/" + e.id),
                              true,
                            );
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
                      <div
                        className="disclosure"
                        id={"articles-" + e.id}
                        data-expanded={expanded}
                        inert={!expanded}
                      >
                        <div className="clip">
                          <div className="articles">
                            {list.map(articleRow)}
                            <button className="add" onClick={() => add(e)}>
                              <Plus size={17} />
                              Add article
                            </button>
                          </div>
                        </div>
                      </div>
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
      </div>
      <dialog ref={picker} aria-labelledby="pick-title">
        <div className="picker-content">
          <div className="picker-heading">
            <h2 id="pick-title">Add article</h2>
            <button aria-label="Close" onClick={() => picker.current?.close()}>
              <X size={18} />
            </button>
          </div>
          <p>Choose where the article belongs.</p>
          {categories.map((c) => (
            <div key={c.id}>
              <h3>{c.title}</h3>
              {children(c.id).map((t) => (
                <button
                  className="pick"
                  key={t.id}
                  onClick={() => {
                    picker.current?.close();
                    add(t);
                  }}
                >
                  {t.title}
                  <ArrowRight size={16} />
                </button>
              ))}
              {!children(c.id).length && (
                <button
                  className="pick"
                  onClick={() => {
                    picker.current?.close();
                    go(c.id);
                  }}
                >
                  Set up a topic first <ArrowRight size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </dialog>
      <dialog ref={modal}>
        {entry && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await update({ ...entry, updated: new Date().toISOString() }))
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
                      readOnly={entry.id === "emergency"}
                      pattern="[+]?[0-9][0-9 ]{1,23}[0-9]"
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
                    required={entry.id !== "s2"}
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
              {notice}
              <button disabled={pending} className="primary">
                Save changes
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </div>
  );
}
