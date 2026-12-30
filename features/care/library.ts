import type { Postcard } from "./postcards";
export type Entry = {
  kind: string;
  id: string;
  title: string;
  description: string;
  parent?: string;
  phone?: string;
  draft?: boolean;
  archived?: boolean;
  revision?: { title: string; description: string };
  updated?: string;
};
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const visible = (rows: Entry[]) =>
  rows.filter(
    (e) =>
      !e.draft &&
      !e.archived &&
      (!e.parent ||
        rows.some(
          (p) =>
            p.id === e.parent &&
            !p.draft &&
            !p.archived &&
            (!p.parent ||
              rows.some((c) => c.id === p.parent && !c.draft && !c.archived)),
        )),
  );
export const path = (id: string) => "/care/guides/" + encodeURIComponent(id);
export const match = (e: Entry, q: string) =>
  (e.title + " " + e.description.replace(/<[^>]*>/g, " "))
    .toLowerCase()
    .includes(q.trim().toLowerCase());

export type Content = { rows: Entry[]; cards: Postcard[] };
export type Snapshot = { content: Content; revision: number };
export function publicContent({ rows, cards }: Content): Content {
  return {
    cards,
    rows: visible(rows).map(
      ({ id, kind, parent, title, description, phone }) => ({
        id,
        kind,
        parent,
        title,
        description,
        phone,
      }),
    ),
  };
}
