"use client";
import { useState, useRef } from "react";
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
  ChevronRight,
  Folder,
  Phone,
  PenLine,
  Check,
  FileText,
  Layers,
  ClipboardList,
} from "lucide-react";
import { defaultCarePathways } from "@/features/care/carePathwayDefaults";
import {
  defaultCareHelplines,
  defaultCarePageCopy as copy,
} from "@/features/care/carePageCopy";
import { stateStamps, LandmarkArt } from "../(frontend)/care/StateCommunities";

type Entry = {
  kind: string;
  id: string;
  title: string;
  description: string;
  parent?: string;
  phone?: string;
  tabs?: { title: string; detail: string }[];
  draft?: boolean;
};
const initial: Entry[] = [
  ...defaultCarePathways.flatMap((c, i) => [
    {
      kind: "Category",
      title: c.title,
      description: c.shortDescription,
      id: String(i),
    },
    ...(c.children || []).map((t, j) => ({
      kind: "Topic",
      title: t.title,
      description: t.shortDescription,
      id: i + "-" + j,
      parent: String(i),
      tabs: t.subsections || [],
    })),
  ]),
  ...defaultCareHelplines.map((h) => ({
    kind: "Helpline",
    title: h.name,
    id: h.id,
    phone: h.phone,
    description: h.description,
  })),
  ...[
    copy.hero,
    copy.helplinesIntro,
    copy.pathwaysIntro,
    copy.statesIntro,
    copy.closing,
  ].map((s, i) => ({
    kind: "Section",
    id: "s" + i,
    title:
      s.heading + ("headingHighlight" in s ? " " + s.headingHighlight : ""),
    description: "intro" in s ? s.intro : s.text,
  })),
];
const sections = ["Resources", "Helplines", "Communities", "Page settings"];
const icons = [Heart, Wallet, House, GraduationCap];
const needsContent = (e: Entry) =>
  e.kind === "Topic" && !e.tabs?.some((t) => t.detail.trim());
export default function Board() {
  const [rows, setRows] = useState(initial),
    [section, setSection] = useState(0),
    [mode, setMode] = useState(0),
    [parent, setParent] = useState(""),
    [query, search] = useState("");
  const [entry, edit] = useState<Entry>(),
    [review, setReview] = useState(false),
    [notice, notify] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const categories = rows.filter((e) => e.kind === "Category"),
    topics = rows.filter((e) => e.kind === "Topic"),
    resources = [...categories, ...topics];
  const category = categories.find((c) => c.id === parent);
  function go(i: number, m = 0, p = "") {
    setSection(i);
    setMode(m);
    setParent(p);
    search("");
    notify("");
  }
  function open(e: Entry) {
    edit(e);
    setReview(false);
    dialog.current?.showModal();
  }
  function save(draft: boolean) {
    if (!entry) return;
    const next = { ...entry, draft };
    setRows(
      rows.some((e) => e.id === entry.id)
        ? rows.map((e) => (e.id === entry.id ? next : e))
        : [...rows, next],
    );
    dialog.current?.close();
    notify(
      draft
        ? "Draft saved in this preview."
        : "Preview updated. The website is unchanged.",
    );
  }
  const filtered = (
    section === 1
      ? rows.filter((e) => e.kind === "Helpline")
      : section === 3
        ? rows.filter((e) => e.kind === "Section")
        : category
          ? topics.filter((e) => e.parent === parent)
          : mode === 1
            ? topics
            : mode === 2
              ? resources.filter((e) => e.draft)
              : mode === 3
                ? topics.filter(needsContent)
                : query
                  ? resources
                  : categories
  ).filter((e) =>
    (e.title + " " + e.description).toLowerCase().includes(query.toLowerCase()),
  );
  const metrics = [
    categories.length,
    topics.length,
    resources.filter((e) => e.draft).length,
    topics.filter(needsContent).length,
  ];
  const kind = section === 1 ? "Helpline" : category ? "Topic" : "Category";
  const list = section !== 0 || category || mode || query;
  return (
    <main>
      <header>
        <strong>
          <Heart size={18} /> MASCA Cares
        </strong>
        <nav>
          {sections.map((s, i) => (
            <button key={s} aria-pressed={section === i} onClick={() => go(i)}>
              {s}
            </button>
          ))}
        </nav>
        <a href="/care" target="_blank" rel="noreferrer">
          View public page <ArrowUpRight size={16} />
        </a>
      </header>
      <div className="heading">
        <div>
          {category && (
            <button className="back" onClick={() => go(0)}>
              <ArrowLeft size={15} />
              All categories
            </button>
          )}
          <h1>{category?.title || sections[section]}</h1>
          <p>
            {category?.description ||
              [
                "Manage the categories and topics students see on the Cares page.",
                "Review student support contacts and phone numbers.",
                "Choose a postcard to try the welcome message and social links.",
                "Edit headings and introductions for the Cares page.",
              ][section]}
          </p>
        </div>
        {section < 2 && (
          <div className="actions">
            {category && (
              <button onClick={() => open(category)}>
                <PenLine size={15} />
                Edit category
              </button>
            )}
            <button
              className="primary"
              onClick={() =>
                open({
                  id: crypto.randomUUID(),
                  kind,
                  title: "",
                  description: "",
                  parent: parent || undefined,
                  tabs: [],
                })
              }
            >
              <Plus size={17} />
              Add {kind.toLowerCase()}
            </button>
          </div>
        )}
      </div>
      {section === 0 && !category && (
        <div className="metrics">
          {["Categories", "Topics", "Drafts", "Needs content"].map(
            (name, i) => {
              const Icon = [Folder, Layers, FileText, ClipboardList][i];
              return (
                <button
                  key={name}
                  aria-pressed={mode === i}
                  onClick={() => go(0, i)}
                >
                  <span>
                    <Icon size={16} />
                    {name}
                  </span>
                  <b>{metrics[i]}</b>
                </button>
              );
            },
          )}
        </div>
      )}
      <div className="hint">
        <b>Design preview</b> Sample content · Changes reset when you refresh.
      </div>
      {notice && (
        <p role="status">
          <Check size={16} /> {notice}
        </p>
      )}
      {section === 2 ? (
        <div className="grid">
          {stateStamps.map((s) => (
            <a
              className="tile"
              key={s.code}
              href={"/care?editor=communities&state=" + s.code + "#communities"}
              target="_blank"
              rel="noreferrer"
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
            <Search size={19} />
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder={
                section === 0 && !parent && !mode
                  ? "Search categories and topics"
                  : "Search this list"
              }
              aria-label="Search"
            />
          </label>
          {mode === 3 && <p>These topics have no tab content yet.</p>}
          <div className={list ? "list" : "grid"}>
            {filtered.map((e) => {
              const Icon = icons[Number(e.id)] || Folder;
              const group = categories.find((c) => c.id === e.parent);
              const count = topics.filter((t) => t.parent === e.id).length;
              return !list ? (
                <button
                  className="tile"
                  key={e.id}
                  onClick={() => go(0, 0, e.id)}
                >
                  <span className="symbol">
                    <Icon size={23} />
                  </span>
                  <h2>{e.title}</h2>
                  <p>{e.description}</p>
                  <footer>
                    {e.draft ? "Draft · " : ""}
                    {count} {count === 1 ? "topic" : "topics"}
                    <ArrowRight size={18} />
                  </footer>
                </button>
              ) : (
                <button className="row" key={e.id} onClick={() => open(e)}>
                  <div>
                    <b>{e.title}</b>
                    <p>{e.phone || group?.title || e.description}</p>
                  </div>
                  {e.draft ? (
                    <small>Draft</small>
                  ) : needsContent(e) ? (
                    <small>Needs content</small>
                  ) : e.kind === "Topic" ? (
                    <span>{e.tabs?.length} tabs</span>
                  ) : null}
                  <ChevronRight size={18} />
                </button>
              );
            })}
          </div>
          {!filtered.length && (
            <p className="empty">
              {query
                ? "No matches. Try another search."
                : mode === 2
                  ? "Saved drafts will appear here."
                  : "Nothing here yet."}
            </p>
          )}
        </>
      )}
      <dialog ref={dialog} aria-label="Edit content">
        {entry && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (review) save(false);
              else setReview(true);
            }}
          >
            <span className="step">
              {review ? "Review" : "Details"} · {entry.kind}
            </span>
            <h2>
              {review
                ? "Student preview"
                : entry.title || "New " + entry.kind.toLowerCase()}
            </h2>
            {review ? (
              <div className="sample">
                <h2>{entry.title}</h2>
                <p>{entry.description}</p>
                {entry.phone && (
                  <b>
                    <Phone size={15} /> {entry.phone}
                  </b>
                )}
                {entry.tabs?.map((t, i) => (
                  <details key={i} open>
                    <summary>{t.title}</summary>
                    <p>{t.detail}</p>
                  </details>
                ))}
                {needsContent(entry) && <p>No content tabs added yet.</p>}
              </div>
            ) : (
              <>
                <label>
                  Title
                  <input
                    required
                    value={entry.title}
                    onChange={(e) => edit({ ...entry, title: e.target.value })}
                  />
                </label>
                {entry.kind === "Helpline" && (
                  <label>
                    Phone number
                    <input
                      required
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
                    required
                    rows={3}
                    value={entry.description}
                    onChange={(e) =>
                      edit({ ...entry, description: e.target.value })
                    }
                  />
                </label>
                {entry.kind === "Topic" && (
                  <>
                    {entry.tabs?.map((tab, i) => (
                      <fieldset key={i}>
                        <legend>Tab {i + 1}</legend>
                        <label>
                          Heading
                          <input
                            required
                            value={tab.title}
                            onChange={(e) =>
                              edit({
                                ...entry,
                                tabs: entry.tabs?.map((t, j) =>
                                  i === j ? { ...t, title: e.target.value } : t,
                                ),
                              })
                            }
                          />
                        </label>
                        <label>
                          Content
                          <textarea
                            required
                            rows={4}
                            value={tab.detail}
                            onChange={(e) =>
                              edit({
                                ...entry,
                                tabs: entry.tabs?.map((t, j) =>
                                  i === j
                                    ? { ...t, detail: e.target.value }
                                    : t,
                                ),
                              })
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            edit({
                              ...entry,
                              tabs: entry.tabs?.filter((_, j) => j !== i),
                            })
                          }
                        >
                          Remove tab
                        </button>
                      </fieldset>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        edit({
                          ...entry,
                          tabs: [
                            ...(entry.tabs || []),
                            { title: "", detail: "" },
                          ],
                        })
                      }
                    >
                      <Plus size={15} />
                      Add tab
                    </button>
                  </>
                )}
              </>
            )}
            <footer>
              <button
                type="button"
                onClick={() =>
                  review ? setReview(false) : dialog.current?.close()
                }
              >
                {review ? "Back" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={!entry.title.trim()}
                onClick={() => save(true)}
              >
                Save draft
              </button>
              <button className="primary">
                {review ? "Apply to preview" : "Review"}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </main>
  );
}
