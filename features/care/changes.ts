import { z } from "zod";
import { postcardError } from "./postcards";
import type { Content, Entry } from "./library";

export type Change =
  | { entry: Entry }
  | { order: string[] }
  | { index: number; card: Content["cards"][number] };

const id = z.string().regex(/^[a-z0-9-]{1,100}$/);
const fields = z.object({ title: z.string(), description: z.string() });
const changeSchema = z.union([
  z.object({
    entry: fields.extend({
      id,
      kind: z.enum(["Category", "Topic", "Article", "Helpline", "Section"]),
      parent: id.optional(),
      phone: z.string().optional(),
      draft: z.boolean().optional(),
      archived: z.boolean().optional(),
      updated: z.string().optional(),
      revision: fields.optional(),
    }),
  }),
  z.object({ order: z.array(id) }),
  z.object({
    index: z.number().int().nonnegative(),
    card: z.object({
      note: z.string(),
      instagramUrl: z.string(),
      whatsappUrl: z.string(),
    }),
  }),
]);

export function applyChange(
  { rows, cards }: Content,
  input: Change,
): Content | null {
  const result = changeSchema.safeParse(input);
  if (!result.success) return null;
  const change = result.data;
  if ("card" in change) {
    if (!cards[change.index] || postcardError(change.card)) return null;
    return {
      rows,
      cards: cards.map((card, i) => (i === change.index ? change.card : card)),
    };
  }
  const byId = new Map(rows.map((e) => [e.id, e]));
  if ("order" in change) {
    const { order } = change;
    if (
      order.length !== rows.length ||
      new Set(order).size !== rows.length ||
      order.some((key) => !byId.has(key))
    )
      return null;
    return { cards, rows: order.map((key) => byId.get(key)!) };
  }
  const e = change.entry;
  const current = byId.get(e.id);
  if (current && current.kind !== e.kind) return null;
  if (!current && (e.kind === "Section" || !z.uuid().safeParse(e.id).success))
    return null;
  if (!e.title.trim() && !e.draft) return null;
  if (e.kind !== "Article" && (e.archived || e.draft || e.revision))
    return null;
  const parentKind =
    e.kind === "Article"
      ? "Topic"
      : e.kind === "Topic"
        ? "Category"
        : undefined;
  if (
    parentKind
      ? byId.get(e.parent || "")?.kind !== parentKind
      : e.parent !== undefined
  )
    return null;
  if (
    e.kind === "Helpline" &&
    (!/^\+?\d[\d ]{1,23}\d$/.test(e.phone || "") ||
      (e.id === "emergency" && e.phone !== "000"))
  )
    return null;
  return {
    cards,
    rows: current ? rows.map((r) => (r.id === e.id ? e : r)) : [...rows, e],
  };
}
