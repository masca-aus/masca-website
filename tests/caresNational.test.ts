import { describe, expect, it, vi } from "vitest";
import { initialContent } from "@/features/care/seed";
import { applyChange } from "@/features/care/changes";
import { publicContent, match } from "@/features/care/library";
import { carePage, helplineVCard } from "@/features/care/publicCarePage";
import { postcardError } from "@/features/care/postcards";
import { saveCares } from "@/features/care/actions";
import { loadCares, caresDB } from "@/features/care/store";

const auth = vi.hoisted(() => vi.fn());
vi.mock("payload", () => ({ getPayload: async () => ({ auth }) }));
vi.mock("@payload-config", () => ({ default: {} }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/features/care/store", () => ({
  loadCares: vi.fn(),
  caresDB: vi.fn(),
}));

const { rows, cards } = initialContent;
const article = rows.find((e) => e.id === "bringing-food-from-malaysia")!;
const editor = {
  status: "active",
  role: "editor",
  email: "editor@masca.org.au",
  permissions: { "care-pathways": { view: true, edit: true, scopes: [] } },
};

describe("National Cares", () => {
  it("starts with linked, searchable student guides and valid local postcards", () => {
    const articles = rows.filter((e) => e.kind === "Article");
    expect(articles.length).toBeGreaterThanOrEqual(24);
    expect(new Set(rows.map((e) => e.id)).size).toBe(rows.length);
    for (const row of rows)
      expect(
        applyChange(initialContent, { entry: row }),
        row.title,
      ).not.toBeNull();
    for (const word of ["sambal", "OSHC", "ringgit", "Monash", "Bahasa Melayu"])
      expect(
        articles.some((a) => match(a, word)),
        word,
      ).toBe(true);
    expect(cards).toHaveLength(6);
    cards.forEach((card) => expect(postcardError(card)).toBe(""));
  });
  it("does not serialize private revisions, drafts or archived content", () => {
    const revised = {
      ...article,
      revision: { title: "unpublished", description: "private" },
    };
    const change = applyChange(initialContent, { entry: revised })!;
    const student = publicContent(change);
    expect(student.rows.find((e) => e.id === article.id)).toMatchObject(
      article,
    );
    expect(JSON.stringify(student)).not.toContain("unpublished");
    for (const entry of [
      { ...revised, archived: true },
      { ...revised, draft: true },
    ])
      expect(
        publicContent({
          ...change,
          rows: [...rows.filter((e) => e.id !== article.id), entry],
        }).rows,
      ).not.toContainEqual(expect.objectContaining({ id: article.id }));
  });
  it("rejects invalid moves, external invites, incomplete sorting and emergency number changes", () => {
    expect(
      applyChange(initialContent, { entry: { ...article, parent: "0" } }),
    ).toBeNull();
    expect(
      applyChange(initialContent, { order: rows.map(() => article.id) }),
    ).toBeNull();
    expect(
      applyChange(initialContent, {
        index: 1,
        card: { ...cards[1], whatsappUrl: "https://example.com/fake" },
      }),
    ).toBeNull();
    expect(
      applyChange(initialContent, {
        entry: { ...rows.find((e) => e.id === "emergency")!, phone: "123" },
      }),
    ).toBeNull();
    const { helplines } = carePage(rows);
    expect(helplineVCard(helplines.find((h) => h.urgent)!)).toContain(
      "TEL;TYPE=VOICE:000",
    );
  });
  it("requires editing access and rejects stale updates before writing", async () => {
    for (const user of [
      null,
      { ...editor, status: "suspended" },
      { ...editor, permissions: {} },
      {
        ...editor,
        permissions: { "care-pathways": { view: true, edit: false } },
      },
    ]) {
      auth.mockResolvedValue({ user });
      expect(await saveCares({ entry: article }, 1)).toContain("access");
    }
    expect(loadCares).not.toHaveBeenCalled();
    auth.mockResolvedValue({ user: editor });
    vi.mocked(loadCares).mockResolvedValue({
      revision: 2,
      content: initialContent,
    });
    expect(await saveCares({ entry: article }, 1)).toContain("Another editor");
    expect(caresDB).not.toHaveBeenCalled();
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({ rowCount: 1 });
    vi.mocked(caresDB).mockReturnValue({ query } as unknown as ReturnType<
      typeof caresDB
    >);
    expect(await saveCares({ entry: article }, 2)).toContain("Another editor");
    expect(await saveCares({ index: 2, card: cards[2] }, 2)).toBe("");
  });
});
