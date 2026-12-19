"use client";

import { useDocumentDrawer } from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, Compass, GraduationCap, HeartHandshake, House, LifeBuoy,
  Pencil, Plus, ShieldCheck, Users, Wallet, type LucideIcon,
} from "lucide-react";
import type { CarePathwayIcon } from "@/features/care/carePathwayIcons";
import { AdminLink as Link } from "../AdminNavigationContext";

export type BoardTopic = { id: number; title: string; shortDescription: string; tabCount: number };
export type BoardCategory = {
  id: number;
  title: string;
  header: string;
  icon: CarePathwayIcon;
  shortDescription: string;
  topics: BoardTopic[];
};

const COLLECTION = "care-pathways";
const BOARD_URL = `/admin/collections/${COLLECTION}`;
const CARES_EDITOR_OPEN_EVENT = "masca:cares-editor-open";

function openCaresEditor(openDrawer: () => void, id?: number | string) {
  window.dispatchEvent(new CustomEvent(CARES_EDITOR_OPEN_EVENT, { detail: { id: id == null ? null : String(id) } }));
  openDrawer();
}

// Mirrors the public page so the tiles read the way the site does.
const icons: Record<CarePathwayIcon, LucideIcon> = {
  heart: HeartHandshake, wallet: Wallet, home: House, graduation: GraduationCap,
  briefcase: BriefcaseBusiness, shield: ShieldCheck, users: Users, compass: Compass,
};
const defaultEyebrows = ["Start here", "Plan ahead", "Find your footing", "Keep moving"];
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Re-reads the board after the drawer saves or deletes something. */
function useRefreshAfter(close?: () => void) {
  const router = useRouter();
  return {
    onSave: () => router.refresh(),
    onDelete: () => {
      close?.();
      router.refresh();
    },
  };
}

export function CaresBoardClient({ categories, openCategoryId, canCreate, classic }: {
  categories: BoardCategory[];
  openCategoryId: number | null;
  classic?: boolean;
  canCreate: boolean;
}) {
  const open = categories.find((category) => category.id === openCategoryId);
  return (
    <div className="cares-board">
      {open ? (
        <CategoryView boardUrl={classic ? BOARD_URL + "?editor=classic" : BOARD_URL} category={open} index={categories.indexOf(open)} canCreate={canCreate} />
      ) : (
        <CategoriesView categories={categories} canCreate={canCreate} />
      )}
    </div>
  );
}

function CategoriesView({ categories, canCreate }: { categories: BoardCategory[]; canCreate: boolean }) {
  return (
    <>
      <header className="cares-board__heading">
        <div>
          <h1>Cares</h1>
          <p>Each tile is a category on the Cares page. Open one to manage its topics.</p>
        </div>
        <div className="cares-board__actions">
          <Link href="/admin/globals/care-page" className="masca-action masca-action--secondary">
            <LifeBuoy size={16} aria-hidden="true" /> Page wording &amp; helplines
          </Link>
          <a href="/care#choose-a-path" target="_blank" rel="noopener noreferrer" className="masca-action masca-action--secondary">
            View on site <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </header>

      <section aria-labelledby="cares-categories-heading">
        <h2 id="cares-categories-heading" className="cares-board__section-title">
          Categories <span>{categories.length}</span>
        </h2>
        <ul className="cares-board__grid">
          {categories.map((category, index) => {
            const Icon = icons[category.icon];
            return (
              <li key={category.id}>
                <Link href={`${BOARD_URL}?category=${category.id}`} className="cares-tile cares-tile--category">
                  <span className="cares-tile__icon"><Icon size={22} aria-hidden="true" /></span>
                  <span className="cares-tile__eyebrow">{category.header || defaultEyebrows[index % defaultEyebrows.length]}</span>
                  <strong className="cares-tile__title">{category.title}</strong>
                  <span className="cares-tile__text">{category.shortDescription}</span>
                  <span className="cares-tile__footer">
                    {plural(category.topics.length, "topic")} <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
          {canCreate && (
            <li>
              <AddTile label="Add category" hint="A new tile on the Cares page" initialData={{ entryType: "parent" }} />
            </li>
          )}
        </ul>
        {categories.length === 0 && !canCreate && <p className="cares-board__empty">No categories yet.</p>}
      </section>
    </>
  );
}

function CategoryView({ boardUrl, category, index, canCreate }: { boardUrl: string; category: BoardCategory; index: number; canCreate: boolean }) {
  const router = useRouter();
  const [EditDrawer, , { openDrawer, closeDrawer }] = useDocumentDrawer({ collectionSlug: COLLECTION, id: category.id });
  const { onSave } = useRefreshAfter();
  const Icon = icons[category.icon];

  return (
    <>
      <nav aria-label="Breadcrumb" className="cares-board__crumbs">
        <Link href={boardUrl}><ArrowLeft size={14} aria-hidden="true" /> Cares</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{category.title}</span>
      </nav>

      <header className="cares-board__heading cares-board__heading--category">
        <span className="cares-tile__icon cares-tile__icon--large"><Icon size={28} aria-hidden="true" /></span>
        <div>
          <span className="cares-tile__eyebrow">{category.header || defaultEyebrows[index % defaultEyebrows.length]}</span>
          <h1>{category.title}</h1>
          <p>{category.shortDescription}</p>
        </div>
        <div className="cares-board__actions">
          <button type="button" className="masca-action masca-action--secondary" onClick={() => openCaresEditor(openDrawer, category.id)}>
            <Pencil size={15} aria-hidden="true" /> Edit category
          </button>
        </div>
      </header>
      <EditDrawer
        onSave={onSave}
        onDelete={() => {
          closeDrawer();
          router.push(boardUrl);
          router.refresh();
        }}
      />

      <section aria-labelledby="cares-topics-heading">
        <h2 id="cares-topics-heading" className="cares-board__section-title">
          Topics <span>{category.topics.length}</span>
        </h2>
        <ul className="cares-board__grid">
          {category.topics.map((topic) => <li key={topic.id}><TopicTile topic={topic} /></li>)}
          {canCreate && (
            <li>
              <AddTile
                label="Add topic"
                hint={`A new page under ${category.title}`}
                initialData={{ entryType: "child", parent: category.id }}
              />
            </li>
          )}
        </ul>
        {category.topics.length === 0 && (
          <p className="cares-board__empty">
            This category has no topics yet, so its card on the Cares page has nothing to open.
          </p>
        )}
      </section>
    </>
  );
}

function TopicTile({ topic }: { topic: BoardTopic }) {
  const [Drawer, , { openDrawer, closeDrawer }] = useDocumentDrawer({ collectionSlug: COLLECTION, id: topic.id });
  const refresh = useRefreshAfter(closeDrawer);
  return (
    <>
      <button type="button" className="cares-tile cares-tile--topic" onClick={() => openCaresEditor(openDrawer, topic.id)}>
        <strong className="cares-tile__title">{topic.title}</strong>
        <span className="cares-tile__text">{topic.shortDescription}</span>
        <span className="cares-tile__footer">
          {topic.tabCount ? plural(topic.tabCount, "tab") : "No tabs yet"}
          <span className="cares-tile__edit"><Pencil size={13} aria-hidden="true" /> Edit</span>
        </span>
      </button>
      <Drawer {...refresh} />
    </>
  );
}

function AddTile({ label, hint, initialData }: { label: string; hint: string; initialData: Record<string, unknown> }) {
  const [Drawer, , { openDrawer, closeDrawer }] = useDocumentDrawer({ collectionSlug: COLLECTION });
  const router = useRouter();
  return (
    <>
      <button type="button" className="cares-tile cares-tile--add" onClick={() => openCaresEditor(openDrawer)}>
        <span className="cares-tile__plus"><Plus size={22} aria-hidden="true" /></span>
        <strong className="cares-tile__title">{label}</strong>
        <span className="cares-tile__text">{hint}</span>
      </button>
      <Drawer
        initialData={initialData}
        onSave={({ operation }) => {
          // A fresh drawer each time: close after the first save so the next "Add" starts blank.
          if (operation === "create") closeDrawer();
          router.refresh();
        }}
      />
    </>
  );
}
